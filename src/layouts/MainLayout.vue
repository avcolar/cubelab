<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated>
      <q-toolbar>
        <q-toolbar-title>CubeLab</q-toolbar-title>
      </q-toolbar>
    </q-header>

    <q-page-container>
      <q-page class="cube-page">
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

const canvasRef = ref(null)

const cube = useCubeRenderer(canvasRef)
useCubeControls(canvasRef, cube)
provide('cube', cube)
</script>

<style scoped>
.cube-page {
  position: relative;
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