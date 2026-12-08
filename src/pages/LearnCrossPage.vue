<template>
  <q-page class="case-page">
    <div class="case-header">
      <div class="case-top">
        <glass-btn square icon="arrow_back" aria-label="Back to Train" @click="router.push({ name: 'learn' })" />
        <div class="case-title">CROSS</div>
      </div>
      <div class="alg-label">Solve the white cross</div>
    </div>

    <div class="case-cube">
      <cube-view :key="cubeKey" :initial-moves="initialMoves" :show-shuffle="false" show-scramble mask-mode="cross" @scramble="scramble()" />
    </div>
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import CubeView from '../components/CubeView.vue'
import GlassBtn from '../components/GlassBtn.vue'
import { generateShuffle } from '../cube/index.js'
import { CROSS_ORIENTATION } from '../learn/cross.js'

const router = useRouter()

// Face moves only: slices would move the white centre off the bottom.
function newMoves () {
  return [...CROSS_ORIENTATION.map((move) => ({ ...move })), ...generateShuffle(20, Math.random, true)]
}

const cubeKey = ref(0)
const initialMoves = ref(newMoves())

function scramble () {
  initialMoves.value = newMoves()
  cubeKey.value += 1
}
</script>

<style scoped>
.case-page {
  display: flex;
  flex-direction: column;
}

.case-header {
  flex: 0 0 auto;
  padding: calc(env(safe-area-inset-top, 0px) + 12px) 16px 12px;
}

.case-top {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.case-title {
  flex: 1 1 auto;
  font-size: 20px;
  font-weight: 700;
}

.alg-label {
  font-size: 14px;
  font-weight: 700;
  opacity: 0.6;
}

.case-cube {
  position: relative;
  flex: 1 1 0;
  min-height: 280px;
}
</style>
