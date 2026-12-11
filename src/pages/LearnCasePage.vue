<template>
  <q-page class="case-page">
    <div v-if="item === null || category === null" class="case-header">
      <div class="case-top">
        <glass-btn square icon="arrow_back" aria-label="Back" @click="goBack()" />
        <div class="case-title">Case not found</div>
      </div>
    </div>

    <template v-else>
      <div class="case-header">
        <case-pattern v-if="showThumb" class="case-thumb" :category-id="category.id" :case-item="item" size="64" />
        <div class="case-top">
          <glass-btn square icon="arrow_back" aria-label="Back" @click="goBack()" />
          <div class="case-title">{{ category.name }} - {{ item.name }}</div>
        </div>
        <div class="alg-label">Shuffle algorithm</div>
        <div class="alg-text">{{ shuffleText }}</div>
        <div class="alg-label">Solution</div>
        <div class="alg-text alg-solution">{{ prettyAlgorithm(item.solution) }}</div>
      </div>

      <div class="case-cube">
        <cube-view
          :key="`${cubeKey}#${resetCount}`"
          :initial-moves="initialMoves"
          :show-shuffle="false"
          show-reset
          :mask-mode="['cross', 'f2l'].includes(category.id) ? category.id : null"
          @reset="resetCount += 1"
        />
        <glass-btn
          class="case-nav case-nav-prev"
          square
          icon="chevron_left"
          aria-label="Previous case"
          title="Previous case"
          :disable="adjacent.previous === null"
          @click="goTo(adjacent.previous)"
        />
        <glass-btn
          class="case-nav case-nav-next"
          square
          icon="chevron_right"
          aria-label="Next case"
          title="Next case"
          :disable="adjacent.next === null"
          @click="goTo(adjacent.next)"
        />
      </div>
    </template>
  </q-page>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import CubeView from '../components/CubeView.vue'
import CasePattern from '../components/CasePattern.vue'
import GlassBtn from '../components/GlassBtn.vue'
import { invertNotation, prettyAlgorithm } from '../learn/algorithm.js'
import { getAdjacentCases, getCase, getCategory } from '../learn/index.js'
import { buildInitialMoves } from '../learn/cross.js'

const resetCount = ref(0)
const route = useRoute()
const router = useRouter()

const category = computed(() => getCategory(String(route.params.category)))
const item = computed(() => getCase(String(route.params.category), String(route.params.caseId)))
const shuffleText = computed(() => (item.value === null ? '' : invertNotation(item.value.solution)))
const initialMoves = computed(() => {
  return item.value === null ? [] : buildInitialMoves(item.value.solution)
})
const showThumb = computed(() => ['oll', 'pll'].includes(String(route.params.category)))
const adjacent = computed(() => {
  return getAdjacentCases(String(route.params.category), String(route.params.caseId)) ?? { previous: null, next: null }
})
const cubeKey = computed(() => {
  return `${route.params.category}/${route.params.caseId}`
})

function goTo (caseId) {
  router.replace({ name: 'learn-case', params: { category: String(route.params.category), caseId } })
}

function goBack () {
  router.push({ name: 'learn-category', params: { category: String(route.params.category) } })
}
</script>

<style scoped>
.case-page {
  display: flex;
  flex-direction: column;
}

.case-header {
  position: relative;
  flex: 0 0 auto;
  padding: calc(env(safe-area-inset-top, 0px) + 12px) 16px 12px;
}

.case-top {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.case-thumb {
  float: right;
  margin: 0 0 8px 12px;
  display: block;
  width: 64px;
  height: 64px;
  pointer-events: none;
}

.case-title {
  font-size: 20px;
  font-weight: 700;
}

.alg-label {
  margin-top: 8px;
  font-size: 12px;
  font-weight: 700;
  opacity: 0.6;
}

.alg-text {
  margin-top: 2px;
  font-family: ui-monospace, Menlo, Consolas, monospace;
  font-size: 16px;
  line-height: 1.4;
  word-break: break-word;
}

.alg-solution {
  color: #ffd600;
}

.case-cube {
  position: relative;
  flex: 1 1 0;
  min-height: 280px;
}

.case-nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  z-index: 2;
}

.case-nav-prev {
  left: calc(env(safe-area-inset-left, 0px) + 8px);
}

.case-nav-next {
  right: calc(env(safe-area-inset-right, 0px) + 8px);
}
</style>