<template>
  <div />
</template>
<script setup>
import { ref } from 'vue'
import { useCubeControls } from '../composables/useCubeControls.js'
import { useCubeRenderer } from '../composables/useCubeRenderer.js'

const canvasRef = ref(null)
const cube = useCubeRenderer(canvasRef)
useCubeControls(canvasRef, cube)
window.cubeLab = cube // temporary, remove in Stage 4
</script>

<style scoped>
.cube-canvas {
  display: block;
  width: 100%;
  height: calc(100vh - 50px);
}
</style>