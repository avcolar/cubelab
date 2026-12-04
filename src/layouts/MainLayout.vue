<template>
  <q-layout view="hHh lpR fFf">
    <q-page-container>
      <q-page class="cube-page" :style="{ background: pageBackground }">
        <canvas ref="canvasRef" class="cube-canvas" />
        <control-panel />
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { provide, ref } from 'vue'
import ControlPanel from '../components/ControlPanel.vue'
import { useCubeControls } from '../composables/useCubeControls.js'
import { useCubeRenderer } from '../composables/useCubeRenderer.js'
import { THEME, toCssColor } from '../theme.js'

const canvasRef = ref(null)
const pageBackground = toCssColor(THEME.background)

const cube = useCubeRenderer(canvasRef)
useCubeControls(canvasRef, cube)
provide('cube', cube)
</script>

<style scoped>
.cube-page {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  min-height: 0;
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