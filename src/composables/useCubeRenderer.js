import {
  BoxGeometry,
  CanvasTexture,
  EdgesGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  Shape,
  ShapeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer
} from 'three'
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import {
  FACE_NAMES,
  FACES,
  MOVE_SPECS,
  applyMove,
  createHistory,
  createSolvedState,
  generateShuffle,
  getCubeletKind,
  getMoveIds,
  hasWhiteSticker,
  isValidMove,
  parseNotation,
  resolveOrientation
} from '../cube/index.js'
import { THEME } from '../theme.js'

const CUBELET_SIZE = 0.96
const HALF_SIZE = CUBELET_SIZE / 2
const STICKER_SIZE = 0.82
const STICKER_RADIUS = 0.14
const STICKER_OFFSET = 0.002
const STICKER_CURVE_SEGMENTS = 6
const LABEL_SIZE = 0.64
const LABEL_OFFSET = 0.004 // must stay larger than STICKER_OFFSET
const LABEL_TEXTURE_SIZE = 64
const FIELD_OF_VIEW = 40
const BOUNDING_RADIUS = Math.sqrt(3) * 1.5
const FIT_MARGIN = 1.1
const MAX_PIXEL_RATIO = 2
const ELEVATION_LIMIT = 1.45
const DEFAULT_AZIMUTH = 0.7
const DEFAULT_ELEVATION = 0.5
const MOVE_DURATION_MS = 220
const SEQUENCE_DURATION_MS = 130
const SHUFFLE_LENGTH = 20

const AXIS_KEYS = Object.freeze(['x', 'y', 'z'])
const FILTER_KEYS = Object.freeze({ center: 'centers', edge: 'edges', corner: 'corners' })
const VARIANTS = Object.freeze(['normal', 'dim'])

// Opacity and brightness per style and variant. "dim" is used by the Whites highlight.
const STYLE_SPECS = Object.freeze({
  grid: {
    transparent: false,
    normal: { sticker: 1, plastic: 1, shade: 1 },
    dim: { sticker: 1, plastic: 1, shade: 0.22 }
  },
  glass: {
    transparent: true,
    normal: { sticker: 0.6, plastic: 0.18, shade: 1 },
    dim: { sticker: 0.12, plastic: 0.04, shade: 1 }
  }
})

function easeInOutQuad (t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
}

function computeFitDistance (aspect) {
  const verticalHalf = (FIELD_OF_VIEW * Math.PI) / 360
  const horizontalHalf = Math.atan(Math.tan(verticalHalf) * aspect)
  return (BOUNDING_RADIUS * FIT_MARGIN) / Math.sin(Math.min(verticalHalf, horizontalHalf))
}

/** A rounded square in the XY plane, drawn counter-clockwise so it faces +z. */
function createStickerGeometry () {
  const h = STICKER_SIZE / 2
  const r = STICKER_RADIUS
  const shape = new Shape()
  shape.moveTo(-h + r, -h)
  shape.lineTo(h - r, -h)
  shape.quadraticCurveTo(h, -h, h, -h + r)
  shape.lineTo(h, h - r)
  shape.quadraticCurveTo(h, h, h - r, h)
  shape.lineTo(-h + r, h)
  shape.quadraticCurveTo(-h, h, -h, h - r)
  shape.lineTo(-h, -h + r)
  shape.quadraticCurveTo(-h, -h, -h + r, -h)
  return new ShapeGeometry(shape, STICKER_CURVE_SEGMENTS)
}

function createFaceMaterial (colorHex, opacity, shade, transparent) {
  const material = new MeshBasicMaterial({
    color: colorHex,
    transparent,
    opacity,
    depthWrite: !transparent,
    polygonOffset: !transparent,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1
  })
  material.color.multiplyScalar(shade)
  return material
}

/** Returns sets[style][variant] = { U, D, L, R, F, B, plastic }. */
function buildMaterialSets (track) {
  const sets = {}
  for (const styleName of Object.keys(STYLE_SPECS)) {
    const spec = STYLE_SPECS[styleName]
    sets[styleName] = {}
    for (const variant of VARIANTS) {
      const level = spec[variant]
      const set = {}
      for (const face of FACE_NAMES) {
        set[face] = track(
          createFaceMaterial(THEME.stickers[face], level.sticker, level.shade, spec.transparent)
        )
      }
      set.plastic = track(
        createFaceMaterial(THEME.plastic, level.plastic, level.shade, spec.transparent)
      )
      sets[styleName][variant] = set
    }
  }
  return sets
}

function createLabelMaterial (text, track) {
  const canvas = document.createElement('canvas')
  canvas.width = LABEL_TEXTURE_SIZE
  canvas.height = LABEL_TEXTURE_SIZE
  const context = canvas.getContext('2d')
  if (context === null) {
    throw new Error('2D canvas context is unavailable.')
  }
  const centre = LABEL_TEXTURE_SIZE / 2
  context.font = `bold ${Math.round(LABEL_TEXTURE_SIZE * 0.62)}px sans-serif`
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.lineJoin = 'round'
  context.lineWidth = LABEL_TEXTURE_SIZE * 0.1
  context.strokeStyle = '#000000'
  context.fillStyle = '#ffffff'
  context.strokeText(text, centre, centre)
  context.fillText(text, centre, centre)
  const texture = track(new CanvasTexture(canvas))
  return track(new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }))
}

/**
 * Creates a mesh lying just outside one face of a cubelet, in its local frame.
 * The geometry must lie in the XY plane facing +z.
 */
function createFacePlane (geometry, material, face, distance) {
  const { axis, sign } = FACES[face]
  const plane = new Mesh(geometry, material)
  const offset = (HALF_SIZE + distance) * sign
  plane.position.set(
    axis === 0 ? offset : 0,
    axis === 1 ? offset : 0,
    axis === 2 ? offset : 0
  )
  if (axis === 0) {
    plane.rotation.y = sign * (Math.PI / 2)
  } else if (axis === 1) {
    plane.rotation.x = -sign * (Math.PI / 2)
  } else if (sign < 0) {
    plane.rotation.y = Math.PI
  }
  return plane
}

/**
 * Three.js renderer for the cube.
 * @param {import('vue').Ref<HTMLCanvasElement|null>} canvasRef
 */
export function useCubeRenderer (canvasRef) {
  // Reactive settings, bound to the UI.
  const style = ref('grid')
  const filters = reactive({ centers: true, edges: true, corners: true })
  const highlightWhites = ref(false)
  const showNumbers = ref(false)
  const showFaces = ref(false)
  const isBusy = ref(false)
  const historyLength = ref(0)
  const errorMessage = ref('')
  const canUndo = computed(() => historyLength.value > 0 && !isBusy.value)

  // Non-reactive internals.
  const history = createHistory()
  const queue = []
  const entries = []
  const meshes = []
  const disposables = []
  const orbit = {
    azimuth: DEFAULT_AZIMUTH,
    elevation: DEFAULT_ELEVATION,
    distance: computeFitDistance(1)
  }
  // Scratch objects, allocated once and reused.
  const scratchMatrix = new Matrix4()
  const scratchVector = new Vector3()
  const scratchPointer = new Vector2()

  let state = createSolvedState()
  let renderer = null
  let scene = null
  let camera = null
  let cubeGroup = null
  let pivot = null
  let raycaster = null
  let materialSets = null
  let lineMaterials = null
  let resizeObserver = null
  let frameId = 0
  let active = null
  let needsRender = true
  let cameraDirty = true

  function track (item) {
    disposables.push(item)
    return item
  }

  function markCameraDirty () {
    cameraDirty = true
    needsRender = true
  }

  function updateCamera () {
    const cosElevation = Math.cos(orbit.elevation)
    camera.position.set(
      orbit.distance * cosElevation * Math.sin(orbit.azimuth),
      orbit.distance * Math.sin(orbit.elevation),
      orbit.distance * cosElevation * Math.cos(orbit.azimuth)
    )
    camera.lookAt(0, 0, 0)
    cameraDirty = false
  }

  /** Writes a cubelet's logical position and orientation into its mesh. */
  function syncEntry (entry, cubelet) {
    const o = cubelet.orient
    entry.mesh.position.set(cubelet.pos[0], cubelet.pos[1], cubelet.pos[2])
    scratchMatrix.set(
      o[0], o[1], o[2], 0,
      o[3], o[4], o[5], 0,
      o[6], o[7], o[8], 0,
      0, 0, 0, 1
    )
    entry.mesh.quaternion.setFromRotationMatrix(scratchMatrix)
  }

  function applyMaterials () {
    const styleName = style.value
    if (STYLE_SPECS[styleName] === undefined) {
      return
    }
    for (const entry of entries) {
      const variant = highlightWhites.value && !entry.white ? 'dim' : 'normal'
      const set = materialSets[styleName][variant]
      entry.mesh.material = set.plastic
      for (const sticker of entry.stickers) {
        sticker.mesh.material = set[sticker.face]
      }
      entry.outline.material = lineMaterials[styleName]
    }
    needsRender = true
  }

  function applyFilters () {
    for (const entry of entries) {
      entry.mesh.visible = filters[FILTER_KEYS[entry.kind]]
    }
    needsRender = true
  }

  function applyLabels () {
    for (const entry of entries) {
      const hideNumbers = showFaces.value && entry.kind === 'center'
      for (const plane of entry.numberPlanes) {
        plane.visible = showNumbers.value && !hideNumbers
      }
      if (entry.facePlane !== null) {
        entry.facePlane.visible = showFaces.value
      }
    }
    needsRender = true
  }

  function buildCubelets () {
    const boxGeometry = track(new BoxGeometry(CUBELET_SIZE, CUBELET_SIZE, CUBELET_SIZE))
    const edgesGeometry = track(new EdgesGeometry(boxGeometry))
    const stickerGeometry = track(createStickerGeometry())
    const planeGeometry = track(new PlaneGeometry(LABEL_SIZE, LABEL_SIZE))
    materialSets = buildMaterialSets(track)
    lineMaterials = {
      grid: track(new LineBasicMaterial({ color: THEME.gridLine })),
      glass: track(new LineBasicMaterial({
        color: THEME.glassLine,
        transparent: true,
        opacity: 0.45
      }))
    }
    const numberMaterials = state.map((cubelet) => createLabelMaterial(String(cubelet.id + 1), track))
    const faceMaterials = {}
    for (const face of FACE_NAMES) {
      faceMaterials[face] = createLabelMaterial(face, track)
    }

    for (const cubelet of state) {
      const mesh = new Mesh(boxGeometry, materialSets.grid.normal.plastic)
      mesh.userData.cubeletId = cubelet.id
      const outline = new LineSegments(edgesGeometry, lineMaterials.grid)
      mesh.add(outline)

      const kind = getCubeletKind(cubelet)
      const stickers = []
      const numberPlanes = []
      let facePlane = null
      for (const face of FACE_NAMES) {
        const { axis, sign } = FACES[face]
        if (cubelet.home[axis] !== sign) {
          continue
        }
        const stickerMesh = createFacePlane(
          stickerGeometry,
          materialSets.grid.normal[face],
          face,
          STICKER_OFFSET
        )
        mesh.add(stickerMesh)
        stickers.push({ mesh: stickerMesh, face })

        const numberPlane = createFacePlane(
          planeGeometry,
          numberMaterials[cubelet.id],
          face,
          LABEL_OFFSET
        )
        numberPlane.visible = false
        mesh.add(numberPlane)
        numberPlanes.push(numberPlane)

        if (kind === 'center') {
          facePlane = createFacePlane(planeGeometry, faceMaterials[face], face, LABEL_OFFSET)
          facePlane.visible = false
          mesh.add(facePlane)
        }
      }

      const entry = {
        id: cubelet.id,
        kind,
        white: hasWhiteSticker(cubelet),
        mesh,
        outline,
        stickers,
        numberPlanes,
        facePlane
      }
      syncEntry(entry, cubelet)
      cubeGroup.add(mesh)
      entries.push(entry)
      meshes.push(mesh)
    }
  }

  function resize () {
    if (renderer === null) {
      return
    }
    const canvas = renderer.domElement
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    if (width === 0 || height === 0) {
      return
    }
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    orbit.distance = computeFitDistance(camera.aspect)
    markCameraDirty()
  }

  function startNext (now) {
    const item = queue.shift()
    const { axis, sign } = MOVE_SPECS[item.move.face]
    const ids = getMoveIds(state, item.move.face)
    for (const id of ids) {
      pivot.add(entries[id].mesh)
    }
    active = {
      move: item.move,
      ids,
      axisKey: AXIS_KEYS[axis],
      // Matches the logic module: -sign * turns quarter turns about the +axis.
      angle: -sign * item.move.turns * (Math.PI / 2),
      durationMs: item.durationMs,
      startTime: now
    }
  }

  function finishMove () {
    pivot.rotation.set(0, 0, 0)
    state = applyMove(state, active.move)
    for (const id of active.ids) {
      cubeGroup.add(entries[id].mesh)
      syncEntry(entries[id], state[id])
    }
    active = null
    isBusy.value = queue.length > 0
  }

  function advanceAnimation (now) {
    if (active === null) {
      if (queue.length === 0) {
        return
      }
      startNext(now)
    }
    const t = Math.min((now - active.startTime) / active.durationMs, 1)
    pivot.rotation[active.axisKey] = active.angle * easeInOutQuad(t)
    needsRender = true
    if (t >= 1) {
      finishMove()
    }
  }

  function frame (now) {
    frameId = requestAnimationFrame(frame)
    advanceAnimation(now)
    if (!needsRender) {
      return
    }
    if (cameraDirty) {
      updateCamera()
    }
    renderer.render(scene, camera)
    needsRender = false
  }

  function enqueue (moves, durationMs, record) {
    for (const move of moves) {
      if (record) {
        history.push(move)
      }
      queue.push({ move: { face: move.face, turns: move.turns }, durationMs })
    }
    historyLength.value = history.length
    isBusy.value = queue.length > 0
    needsRender = true
  }

  function canAcceptInput () {
    return renderer !== null && !isBusy.value
  }

  /** Turns one layer or slice. Returns false when the move was rejected or ignored. */
  function turn (move) {
    if (!canAcceptInput() || !isValidMove(move)) {
      return false
    }
    enqueue([move], MOVE_DURATION_MS, true)
    return true
  }

  /**
   * Plays twist notation, for example "R U R' U'" or "M E S x y z".
   * @throws {NotationError} when a token is unsupported (not thrown while busy)
   * @returns {boolean} false when ignored or empty
   */
  function playNotation (text) {
    if (!canAcceptInput()) {
      return false
    }
    const moves = parseNotation(text)
    if (moves.length === 0) {
      return false
    }
    enqueue(moves, SEQUENCE_DURATION_MS, true)
    return true
  }

  function shuffle () {
    if (!canAcceptInput()) {
      return false
    }
    enqueue(generateShuffle(SHUFFLE_LENGTH), SEQUENCE_DURATION_MS, true)
    return true
  }

  function undo () {
    if (!canAcceptInput() || history.length === 0) {
      return false
    }
    const inverse = history.undo()
    enqueue([inverse], MOVE_DURATION_MS, false)
    return true
  }

  /**
   * Rotates the whole cube as a recorded move, relative to the current camera.
   * @param {'up'|'down'|'left'|'right'} direction
   * @returns {boolean} false when ignored because an animation is running
   */
  function rotateView (direction) {
    if (!canAcceptInput()) {
      return false
    }
    const move = resolveOrientation(direction, orbit.azimuth)
    enqueue([move], MOVE_DURATION_MS, true)
    return true
  }

  function realign () {
    orbit.azimuth = DEFAULT_AZIMUTH
    orbit.elevation = DEFAULT_ELEVATION
    markCameraDirty()
  }

  function orbitBy (deltaAzimuth, deltaElevation) {
    orbit.azimuth += deltaAzimuth
    orbit.elevation = Math.max(
      -ELEVATION_LIMIT,
      Math.min(ELEVATION_LIMIT, orbit.elevation + deltaElevation)
    )
    markCameraDirty()
  }

  /**
   * Raycasts from client coordinates against the cubelet bodies. Returns the id,
   * the world-space face normal (integer components) and the logical position of
   * the hit cubelet, or null on a miss.
   */
  function pick (clientX, clientY) {
    if (renderer === null) {
      return null
    }
    const rect = renderer.domElement.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) {
      return null
    }
    if (cameraDirty) {
      updateCamera()
    }
    camera.updateMatrixWorld()
    cubeGroup.updateMatrixWorld(true)
    scratchPointer.set(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    )
    raycaster.setFromCamera(scratchPointer, camera)
    const hits = raycaster.intersectObjects(meshes, false)
    for (const hit of hits) {
      // Visibility is checked explicitly rather than relying on Raycaster.
      if (!hit.object.visible || !hit.face) {
        continue
      }
      scratchVector.copy(hit.face.normal).applyQuaternion(hit.object.quaternion)
      const id = hit.object.userData.cubeletId
      return {
        id,
        // "+ 0" converts -0 to 0.
        normal: [
          Math.round(scratchVector.x) + 0,
          Math.round(scratchVector.y) + 0,
          Math.round(scratchVector.z) + 0
        ],
        position: [...state[id].pos]
      }
    }
    return null
  }

  function getCamera () {
    return camera
  }

  function dispose () {
    cancelAnimationFrame(frameId)
    if (resizeObserver !== null) {
      resizeObserver.disconnect()
      resizeObserver = null
    }
    for (const item of disposables) {
      item.dispose()
    }
    disposables.length = 0
    entries.length = 0
    meshes.length = 0
    queue.length = 0
    active = null
    if (renderer !== null) {
      renderer.dispose()
      renderer = null
    }
  }

  watch([style, highlightWhites], applyMaterials)
  watch(filters, applyFilters, { deep: true })
  watch([showNumbers, showFaces], applyLabels)

  onMounted(() => {
    const canvas = canvasRef.value
    if (canvas === null || canvas === undefined) {
      errorMessage.value = 'Canvas element is not available.'
      return
    }
    try {
      renderer = new WebGLRenderer({ canvas, antialias: true })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO))
      renderer.setClearColor(THEME.background, 1)
      scene = new Scene()
      camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 100)
      cubeGroup = new Group()
      pivot = new Group()
      cubeGroup.add(pivot)
      scene.add(cubeGroup)
      raycaster = new Raycaster()
      buildCubelets()
      applyMaterials()
      applyFilters()
      applyLabels()
      resize()
      resizeObserver = new ResizeObserver(resize)
      resizeObserver.observe(canvas)
      frameId = requestAnimationFrame(frame)
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error)
      console.error('CubeLab renderer initialisation failed:', error)
      errorMessage.value = `Renderer initialisation failed: ${reason}`
      dispose()
    }
  })

  onBeforeUnmount(dispose)

  return {
    style,
    filters,
    highlightWhites,
    showNumbers,
    showFaces,
    isBusy,
    canUndo,
    errorMessage,
    turn,
    playNotation,
    shuffle,
    undo,
    rotateView,
    realign,
    orbitBy,
    pick,
    resize,
    getCamera
  }
}