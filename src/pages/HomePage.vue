<template>
  <q-page class="cube-page">
    <cube-view />
  </q-page>
</template>

<script setup>
import CubeView from '../components/CubeView.vue'

defineOptions({ name: 'HomePage' })
</script>

<style scoped>
.cube-page {
  position: relative;
}
</style>