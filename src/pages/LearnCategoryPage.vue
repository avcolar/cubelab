<template>
  <q-page class="category-page">
    <div class="category-top">
      <glass-btn square icon="arrow_back" aria-label="Back to Train" @click="goBack()" />
      <h1 class="category-title">{{ category === null ? 'Not found' : category.name }}</h1>
    </div>

    <p v-if="category === null" class="category-text">This step does not exist.</p>

    <template v-else>
      <p class="category-text">{{ category.description }}</p>
      <p v-if="category.cases.length === 0" class="category-text">
        Cases for {{ category.name }} are coming in a later update.
      </p>

      <div v-for="group in groups" :key="group.name" class="case-group">
        <div v-if="group.name !== ''" class="group-name">{{ group.name }}</div>
        <button
          v-for="item in group.cases"
          :key="item.id"
          type="button"
          class="case-row"
          @click="openCase(item.id)"
        >
          <case-pattern class="case-pattern" :category-id="category.id" :case-item="item" />
          <span class="case-info">
            <span class="case-name">{{ item.name }}</span>
            <span class="case-alg">{{ prettyAlgorithm(item.solution) }}</span>
          </span>
        </button>
      </div>
    </template>
  </q-page>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import CasePattern from '../components/CasePattern.vue'
import GlassBtn from '../components/GlassBtn.vue'
import { getCategory, groupCases } from '../learn/index.js'
import { prettyAlgorithm } from '../learn/algorithm.js'

const route = useRoute()
const router = useRouter()

const category = computed(() => getCategory(String(route.params.category)))
const groups = computed(() => (category.value === null ? [] : groupCases(category.value.cases)))

function goBack () {
  router.push({ name: 'learn' })
}

function openCase (caseId) {
  router.push({
    name: 'learn-case',
    params: { category: String(route.params.category), caseId }
  })
}
</script>

<style scoped>
.category-page {
  padding: calc(env(safe-area-inset-top, 0px) + 16px) 16px 24px;
  max-width: 560px;
  margin: 0 auto;
}

.category-top {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.category-title {
  margin: 0;
  font-size: 28px;
  font-weight: 700;
}

.category-text {
  margin: 0 0 16px;
  opacity: 0.75;
}

.group-name {
  margin: 16px 0 8px;
  font-size: 14px;
  font-weight: 700;
  opacity: 0.7;
}

.case-row {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 48px;
  padding: 6px 4px;
  text-align: left;
  color: inherit;
  border: 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.16);
  background: transparent;
  cursor: pointer;
  content-visibility: auto;
  contain-intrinsic-size: auto 84px;
}

.case-row {
  content-visibility: auto;
  contain-intrinsic-size: auto 84px;
}

.case-row:active {
  background: rgba(255, 255, 255, 0.1);
}

.case-pattern {
  flex: 0 0 72px;
}

.case-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.case-name {
  font-size: 16px;
  font-weight: 700;
}

.case-alg {
  font-family: ui-monospace, Menlo, Consolas, monospace;
  font-size: 14px;
  color: #ffd600;
  overflow-wrap: anywhere;
}
</style>