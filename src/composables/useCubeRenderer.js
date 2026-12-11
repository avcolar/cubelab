import {
  BoxGeometry,
  EdgesGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Quaternion,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer
} from 'three'
import { computed, onActivated, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import {
  FACE_NAMES,
  FACES,
  MOVE_SPECS,
  applyMove,
  applyMoves,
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
import { MASK_PREDICATES } from '../learn/cross.js'
import { THEME } from '../theme.js'
import {
  CUBELET_SIZE,
  FACE_AT_INDEX,
  FIELD_OF_VIEW,
  STYLE_SPECS,
  buildMaterialSets,
  computeFitDistance,
  createFaceMaterial,
  createFacePlane,
  createLabelMaterial,
  createStickerGeometry,
  easeInOutQuad
} from './cubeRendererParts.js'

const STICKER_OFFSET = 0.002
const LABEL_SIZE = 0.64
const LABEL_OFFSET = 0.004 // must stay larger than STICKER_OFFSET
const MAX_PIXEL_RATIO = 1.5
const DEFAULT_AZIMUTH = 0.7
const DEFAULT_ELEVATION = 0.5
const MOVE_DURATION_MS = 220
const VIEW_REALIGN_MS = 350
const SEQUENCE_DURATION_MS = 130
const SHUFFLE_LENGTH = 20

const AXIS_X = new Vector3(1, 0, 0)
const AXIS_Y = new Vector3(0, 1, 0)
// Rotation of the cube that reproduces the former orbit view (azimuth, elevation)
// with a fixed camera: first about y by -azimuth, then about x by +elevation.
const DEFAULT_ROTATION = new Quaternion()
  .setFromAxisAngle(AXIS_X, DEFAULT_ELEVATION)
  .multiply(new Quaternion().setFromAxisAngle(AXIS_Y, -DEFAULT_AZIMUTH))

const AXIS_KEYS = Object.freeze(['x', 'y', 'z'])
const FILTER_KEYS = Object.freeze({ center: 'centers', edge: 'edges', corner: 'corners' })


/** Face name at a centre position such as [0, 1, 0]. */
function faceAtPosition (position) {
  let axis = 2
  if (position[0] !== 0) {
    axis = 0
  } else if (position[1] !== 0) {
    axis = 1
  }
  return FACE_AT_INDEX[axis * 2 + (position[axis] > 0 ? 1 : 0)]
}


/**
 * Three.js renderer for the cube. The camera is fixed; the cube group rotates.
 * @param {import('vue').Ref<HTMLCanvasElement|null>} canvasRef
 * @param {{initialMoves?: {face: string, turns: number}[]}} [options]
 */
export function useCubeRenderer (canvasRef, options = {}) {
  const initialMoves = options.initialMoves ?? []
  const maskPredicate = MASK_PREDICATES[options.maskMode] ?? null

  // Reactive settings, bound to the UI.
  const style = ref('grid')
  const filters = reactive({ centers: true, edges: true, corners: true })
  const highlightWhites = ref(false)
  const showNumbers = ref(false)
  // Free look: drags spin the cube without easing back to the default view afterwards.
  const freeLook = ref(false)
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
  const view = { distance: computeFitDistance(1) }
  // Scratch objects, allocated once and reused.
  const scratchMatrix = new Matrix4()
  const scratchVector = new Vector3()
  const scratchPointer = new Vector2()
  const scratchQuatA = new Quaternion()
  const scratchQuatB = new Quaternion()
  const scratchRight = new Vector3()
  const scratchUp = new Vector3()
  const savedRotation = new Quaternion()

  let state = createSolvedState()
  let renderer = null
  let scene = null
  let camera = null
  let cubeGroup = null
  let pivot = null
  let raycaster = null
  let materialSets = null
  let lineMaterials = null
  let faceMaterials = null
  let mutedMaterial = null
  let resizeObserver = null
  let frameId = 0
  let active = null
  let viewAnim = null
  let needsRender = true
  let cameraDirty = true
  let lastWidth = 0
  let lastHeight = 0
  let lastRatio = 0

  function track (item) {
    disposables.push(item)
    return item
  }

  function markCameraDirty () {
    cameraDirty = true
    kick()
  }

  function updateCamera () {
    camera.position.set(0, 0, view.distance)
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
      if (maskPredicate !== null) {
        applyMask(entry)
      }
    }
    kick()
  }

  /** Learn view: normal dark body, muted stickers except on cubelets the mask mode keeps. */
  function applyMask (entry) {
    entry.mesh.material = materialSets.grid.normal.plastic
    if (!entry.shown) {
      for (const sticker of entry.stickers) {
        sticker.mesh.material = mutedMaterial
      }
    }
  }

  function applyFilters () {
    for (const entry of entries) {
      entry.mesh.visible = filters[FILTER_KEYS[entry.kind]]
    }
    kick()
  }

  /** Face labels show the face a centre currently occupies, not its original face. */
  function refreshFaceLabels () {
    for (const entry of entries) {
      if (entry.facePlane !== null) {
        entry.facePlane.material = faceMaterials[faceAtPosition(state[entry.id].pos)]
      }
    }
  }

  function applyLabels () {
    refreshFaceLabels()
    for (const entry of entries) {
      const hideNumbers = showFaces.value && entry.kind === 'center'
      for (const plane of entry.numberPlanes) {
        plane.visible = showNumbers.value && !hideNumbers
      }
      if (entry.facePlane !== null) {
        entry.facePlane.visible = showFaces.value
      }
    }
    kick()
  }

  function buildCubelets () {
    const boxGeometry = track(new BoxGeometry(CUBELET_SIZE, CUBELET_SIZE, CUBELET_SIZE))
    const edgesGeometry = track(new EdgesGeometry(boxGeometry))
    const stickerGeometry = track(createStickerGeometry())
    const planeGeometry = track(new PlaneGeometry(LABEL_SIZE, LABEL_SIZE))
    materialSets = buildMaterialSets(track)
    mutedMaterial = track(createFaceMaterial(THEME.crossMuted, 1, 1, false))
    lineMaterials = {
      grid: track(new LineBasicMaterial({ color: THEME.gridLine })),
      glass: track(new LineBasicMaterial({
        color: THEME.glassLine,
        transparent: true,
        opacity: 0.45
      }))
    }
    const numberMaterials = state.map((cubelet) => createLabelMaterial(String(cubelet.id + 1)))
    faceMaterials = {}
    for (const face of FACE_NAMES) {
      faceMaterials[face] = createLabelMaterial(face)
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
        shown: maskPredicate !== null && maskPredicate(cubelet),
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
    const ratio = renderer.getPixelRatio()
    if (width !== lastWidth || height !== lastHeight || ratio !== lastRatio) {
      renderer.setSize(width, height, false)
      lastWidth = width
      lastHeight = height
      lastRatio = ratio
    }
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    view.distance = computeFitDistance(camera.aspect)
    markCameraDirty()
  }

  /** Replaces the cube state instantly: solved, then moves. Clears queue and history. */
  function setState (moves) {
    if (renderer === null) {
      return
    }
    if (active !== null) {
      pivot.rotation.set(0, 0, 0)
      for (const id of active.ids) {
        cubeGroup.add(entries[id].mesh)
      }
      active = null
    }
    queue.length = 0
    history.clear()
    historyLength.value = 0
    isBusy.value = false
    state = applyMoves(createSolvedState(), moves)
    for (const entry of entries) {
      syncEntry(entry, state[entry.id])
    }
    refreshFaceLabels()
    kick()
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
    refreshFaceLabels()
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

  /** Eases the cube rotation to the nearest symmetric view (see realign). */
  function advanceView (now) {
    if (viewAnim === null) {
      return
    }
    const t = Math.min((now - viewAnim.startTime) / VIEW_REALIGN_MS, 1)
    cubeGroup.quaternion.slerpQuaternions(viewAnim.from, DEFAULT_ROTATION, easeInOutQuad(t))
    needsRender = true
    if (t >= 1) {
      viewAnim = null
    }
  }

  /** Requests a render and starts the frame loop if it is idle. */
  function kick () {
    needsRender = true
    if (frameId === 0 && renderer !== null) {
      frameId = requestAnimationFrame(frame)
    }
  }

  function frame (now) {
    frameId = 0
    if (renderer === null) {
      return
    }
    advanceAnimation(now)
    advanceView(now)
    if (needsRender) {
      if (cameraDirty) {
        updateCamera()
      }
      renderer.render(scene, camera)
      needsRender = false
    }
    // Keep running only while a move is animating or queued.
    if (active !== null || queue.length > 0 || viewAnim !== null) {
      frameId = requestAnimationFrame(frame)
    }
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
    kick()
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
   * Turns the whole cube one step as a recorded move, relative to the screen.
   * @param {'up'|'down'|'left'|'right'} direction the side the nearest face moves toward
   * @returns {boolean} false when ignored because an animation is running
   */
  function rotateView (direction) {
    if (!canAcceptInput()) {
      return false
    }
    // Screen axes expressed in cube coordinates: apply the inverse cube rotation.
    scratchQuatA.copy(cubeGroup.quaternion).invert()
    scratchRight.copy(AXIS_X).applyQuaternion(scratchQuatA)
    scratchUp.copy(AXIS_Y).applyQuaternion(scratchQuatA)
    const move = resolveOrientation(
      direction,
      [scratchRight.x, scratchRight.y, scratchRight.z],
      [scratchUp.x, scratchUp.y, scratchUp.z]
    )
    enqueue([move], MOVE_DURATION_MS, true)
    return true
  }

  /** Animates the cube rotation back to the default view. Cube state is untouched. */
  function realign () {
    viewAnim = { from: cubeGroup.quaternion.clone(), startTime: performance.now() }
    kick()
  }

  /**
   * Spins the cube freely about the screen axes, with no limit.
   * @param {number} aroundY radians about the screen vertical axis
   * @param {number} aroundX radians about the screen horizontal axis
   */
  function spinBy (aroundY, aroundX) {
    if (cubeGroup === null) {
      return
    }
    scratchQuatA.setFromAxisAngle(AXIS_Y, aroundY)
    scratchQuatB.setFromAxisAngle(AXIS_X, aroundX)
    viewAnim = null
    cubeGroup.quaternion.premultiply(scratchQuatA).premultiply(scratchQuatB).normalize()
    kick()
  }

  function saveView () {
    if (cubeGroup !== null) {
      viewAnim = null
      savedRotation.copy(cubeGroup.quaternion)
    }
  }

  function restoreView () {
    if (cubeGroup !== null) {
      viewAnim = null
      cubeGroup.quaternion.copy(savedRotation)
      kick()
    }
  }

  /** World matrix of the cube group, for projecting cube coordinates to the screen. */
  function getCubeMatrix () {
    cubeGroup.updateMatrixWorld(true)
    return cubeGroup.matrixWorld
  }

  /**
   * Raycasts from client coordinates against the cubelet bodies. Returns the id,
   * the face normal in cube coordinates (integer components) and the logical
   * position of the hit cubelet, or null on a miss.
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
    frameId = 0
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
    cubeGroup = null
    if (renderer !== null) {
      renderer.dispose()
      renderer.forceContextLoss() // free the GL context now; remounts (Scramble) would otherwise exhaust the browser's limit
      renderer = null
    }
  }

  watch([style, highlightWhites], applyMaterials)
  watch(filters, applyFilters, { deep: true })
  watch([showNumbers, showFaces], applyLabels)
  watch(freeLook, (on) => {
    if (!on && cubeGroup !== null) {
      realign()
    }
  })

  onMounted(() => {
    const canvas = canvasRef.value
    if (canvas === null || canvas === undefined) {
      errorMessage.value = 'Canvas element is not available.'
      return
    }
    try {
      state = applyMoves(createSolvedState(), initialMoves)
      renderer = new WebGLRenderer({ canvas, antialias: false })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO))
      renderer.setClearColor(THEME.background, 1)
      scene = new Scene()
      camera = new PerspectiveCamera(FIELD_OF_VIEW, 1, 0.1, 100)
      cubeGroup = new Group()
      cubeGroup.quaternion.copy(DEFAULT_ROTATION)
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
      // Mobile browsers drop the GL context when hidden/backgrounded; three restores it, we must repaint.
      canvas.addEventListener('webglcontextlost', (event) => event.preventDefault())
      canvas.addEventListener('webglcontextrestored', () => {
        resize()
        kick()
      })
      kick()
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error)
      console.error('CubeLab renderer initialisation failed:', error)
      errorMessage.value = `Renderer initialisation failed: ${reason}`
      dispose()
    }
  })

  // Pages kept alive by <keep-alive> return with a stale canvas size.
  onActivated(() => {
    resize()
    kick()
  })

  onBeforeUnmount(dispose)

  return {
    style,
    filters,
    highlightWhites,
    freeLook,
    showNumbers,
    showFaces,
    isBusy,
    canUndo,
    errorMessage,
    turn,
    setState,
    playNotation,
    shuffle,
    undo,
    rotateView,
    realign,
    spinBy,
    saveView,
    restoreView,
    getCubeMatrix,
    pick,
    resize,
    getCamera
  }
}