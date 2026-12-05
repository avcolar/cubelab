<template>
  <q-page class="category-page">
    <div class="category-top">
      <glass-btn square icon="arrow_back" aria-label="Back to Learn" @click="goBack()" />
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
        <div class="case-grid">
          <button
            v-for="item in group.cases"
            :key="item.id"
            type="button"
            class="case-card"
            @click="openCase(item.id)"
          >
            <div class="case-name">{{ item.name }}</div>
            <div v-if="item.description" class="case-text">{{ item.description }}</div>
          </button>
        </div>
      </div>
    </template>
  </q-page>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import GlassBtn from '../components/GlassBtn.vue'
import { getCategory, groupCases } from '../learn/index.js'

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

.case-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.case-card {
  padding: 14px;
  text-align: left;
  color: inherit;
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.12);
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  cursor: pointer;
}

.case-name {
  font-size: 18px;
  font-weight: 700;
}

.case-text {
  margin-top: 4px;
  font-size: 13px;
  opacity: 0.75;
}
</style>