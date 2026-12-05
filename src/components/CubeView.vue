<template>
  <div class="cube-view">
    <canvas ref="canvasRef" class="cube-canvas" />
    <control-panel :show-shuffle="showShuffle" />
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
  showShuffle: { type: Boolean, default: true }
})

const canvasRef = ref(null)
const cube = useCubeRenderer(canvasRef, { initialMoves: props.initialMoves })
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