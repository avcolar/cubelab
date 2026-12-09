import { Vector3 } from 'three'
import { onBeforeUnmount, onMounted } from 'vue'
import { classifyFlick, resolveSwipe } from '../cube/index.js'

const SPIN_RADIANS_PER_PIXEL = 0.008
const SWIPE_THRESHOLD_PX = 16
const SWIPE_THRESHOLD_SQUARED = SWIPE_THRESHOLD_PX * SWIPE_THRESHOLD_PX
const FACE_CENTER_OFFSET = 0.5

/**
 * Pointer input for the cube:
 * - touch a cubelet and swipe: turn a layer or middle slice;
 * - drag on empty space: spin the cube freely, with no limit;
 * - flick on empty space: turn the whole cube one step.
 * Call after useCubeRenderer and pass its return value as cube.
 * @param {import('vue').Ref<HTMLCanvasElement|null>} canvasRef
 * @param {ReturnType<typeof import('./useCubeRenderer.js').useCubeRenderer>} cube
 */
export function useCubeControls (canvasRef, cube) {
  // Scratch objects, allocated once and reused on every event.
  const scratchBase = new Vector3()
  const scratchStep = new Vector3()
  const axisScreen = [[0, 0], [0, 0], [0, 0]]
  const swipe = [0, 0]

  let canvas = null
  let gesture = null

  function releaseCapture (pointerId) {
    try {
      if (canvas !== null && canvas.hasPointerCapture(pointerId)) {
        canvas.releasePointerCapture(pointerId)
      }
    } catch {
      // Releasing capture is best effort; the gesture state is cleared regardless.
    }
  }

  /**
   * Fills axisScreen with the screen-space (pixel) vector of a one-unit step along
   * each cube axis, measured at the centre of the touched face. Cube coordinates
   * are converted to world coordinates with the cube group's matrix first.
   * @returns {boolean} false when the camera or canvas is not usable
   */
  function computeAxisScreen (hit) {
    const camera = cube.getCamera()
    if (camera === null || camera === undefined || canvas === null) {
      return false
    }
    const rect = canvas.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) {
      return false
    }
    camera.updateMatrixWorld()
    const matrix = cube.getCubeMatrix()
    const baseX = hit.position[0] + FACE_CENTER_OFFSET * hit.normal[0]
    const baseY = hit.position[1] + FACE_CENTER_OFFSET * hit.normal[1]
    const baseZ = hit.position[2] + FACE_CENTER_OFFSET * hit.normal[2]
    scratchBase.set(baseX, baseY, baseZ).applyMatrix4(matrix).project(camera)
    for (let axis = 0; axis < 3; axis += 1) {
      scratchStep.set(
        baseX + (axis === 0 ? 1 : 0),
        baseY + (axis === 1 ? 1 : 0),
        baseZ + (axis === 2 ? 1 : 0)
      ).applyMatrix4(matrix).project(camera)
      axisScreen[axis][0] = (scratchStep.x - scratchBase.x) * 0.5 * rect.width
      axisScreen[axis][1] = -(scratchStep.y - scratchBase.y) * 0.5 * rect.height
    }
    return true
  }

  function resolveSwipeGesture (event) {
    swipe[0] = event.clientX - gesture.startX
    swipe[1] = event.clientY - gesture.startY
    if (swipe[0] * swipe[0] + swipe[1] * swipe[1] < SWIPE_THRESHOLD_SQUARED) {
      return
    }
    const hit = gesture.hit
    gesture.mode = 'resolved' // a swipe produces at most one move
    if (cube.isBusy.value || !computeAxisScreen(hit)) {
      return
    }
    const move = resolveSwipe({
      normal: hit.normal,
      position: hit.position,
      swipe,
      axisScreen
    })
    if (move !== null) {
      cube.turn(move)
    }
  }

  function onPointerDown (event) {
    if (gesture !== null) {
      return // a second pointer is ignored
    }
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return
    }
    const hit = cube.isBusy.value ? null : cube.pick(event.clientX, event.clientY)
    gesture = {
      pointerId: event.pointerId,
      mode: hit === null ? 'spin' : 'swipe',
      startX: event.clientX,
      startY: event.clientY,
      startTime: event.timeStamp,
      lastX: event.clientX,
      lastY: event.clientY,
      hit
    }
    if (gesture.mode === 'spin') {
      cube.saveView()
    }
    try {
      canvas.setPointerCapture(event.pointerId)
    } catch {
      // Capture is optional; events still arrive while the pointer is over the canvas.
    }
    event.preventDefault()
  }

  function onPointerMove (event) {
    if (gesture === null || event.pointerId !== gesture.pointerId) {
      return
    }
    if (gesture.mode === 'spin') {
      const deltaX = event.clientX - gesture.lastX
      const deltaY = event.clientY - gesture.lastY
      gesture.lastX = event.clientX
      gesture.lastY = event.clientY
      cube.spinBy(deltaX * SPIN_RADIANS_PER_PIXEL, deltaY * SPIN_RADIANS_PER_PIXEL)
    } else if (gesture.mode === 'swipe') {
      resolveSwipeGesture(event)
    }
  }

  function onPointerEnd (event) {
    if (gesture === null || event.pointerId !== gesture.pointerId) {
      return
    }
    releaseCapture(gesture.pointerId)
    gesture = null
  }

  function onPointerUp (event) {
    if (gesture !== null && event.pointerId === gesture.pointerId && gesture.mode === 'spin') {
      const direction = classifyFlick({
        dx: event.clientX - gesture.startX,
        dy: event.clientY - gesture.startY,
        durationMs: event.timeStamp - gesture.startTime
      })
      if (cube.freeLook.value) {
        // Free look: leave the cube where the drag ended.
      } else if (direction !== null && !cube.isBusy.value) {
        // Undo the spin made during the flick, then turn the cube one step.
        cube.restoreView()
        cube.rotateView(direction)
      } else {
        cube.realign() // ease back to the default view after a free drag
      }
    }
    onPointerEnd(event)
  }

  function onContextMenu (event) {
    event.preventDefault() // a long press on Android may otherwise open a menu
  }

  onMounted(() => {
    canvas = canvasRef.value
    if (canvas === null || canvas === undefined) {
      return
    }
    canvas.style.touchAction = 'none'
    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerup', onPointerUp)
    canvas.addEventListener('pointercancel', onPointerEnd)
    canvas.addEventListener('lostpointercapture', onPointerEnd)
    canvas.addEventListener('contextmenu', onContextMenu)
  })

  onBeforeUnmount(() => {
    if (canvas === null) {
      return
    }
    canvas.removeEventListener('pointerdown', onPointerDown)
    canvas.removeEventListener('pointermove', onPointerMove)
    canvas.removeEventListener('pointerup', onPointerUp)
    canvas.removeEventListener('pointercancel', onPointerEnd)
    canvas.removeEventListener('lostpointercapture', onPointerEnd)
    canvas.removeEventListener('contextmenu', onContextMenu)
    canvas = null
    gesture = null
  })
}