<template>
  <div class="cube-view">
    <canvas ref="canvasRef" class="cube-canvas" />
    <control-panel :show-shuffle="showShuffle" :show-scramble="showScramble"
      :show-reset="showReset"
      @scramble="emit('scramble')"
      @reset="emit('reset')"
    />
  </div>
</template>

<script setup>
import { provide, ref } from 'vue'
import { useCubeControls } from '../composables/useCubeControls.js'
import { useCubeRenderer } from '../composables/useCubeRenderer.js'
import ControlPanel from './ControlPanel.vue'

const props = defineProps({
  // Moves applied instantly at start, without animation or history. Read once.
  initialMoves: { type: Array, default: () => [] },
  showShuffle: { type: Boolean, default: true },
  showScramble: { type: Boolean, default: false },
  showReset: { type: Boolean, default: false },
  // Learn view: 'cross' keeps only the white cross coloured, 'f2l' mutes the last layer. Read once.
  maskMode: { type: String, default: null }
})

const emit = defineEmits(['scramble', 'reset'])
const canvasRef = ref(null)
const cube = useCubeRenderer(canvasRef, { initialMoves: props.initialMoves, maskMode: props.maskMode })
useCubeControls(canvasRef, cube)
provide('cube', cube)
</script>

<style scoped>
.cube-view {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  overflow: hidden;
}

.cube-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: block;
}
</style>