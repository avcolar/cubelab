<template>
  <q-page class="learn-page">
    <h1 class="learn-title">Learn CFOP</h1>
    <p class="learn-description">
      Learn the CROSS, F2L, OLL and PLL steps of CFOP. Choose a step and solve it on the cube.
    </p>

    <div class="learn-cards">
      <button
        v-for="category in CATEGORIES"
        :key="category.id"
        type="button"
        class="learn-card"
        @click="open(category.id)"
      >
        <div class="learn-card-name">{{ category.name }}</div>
        <div class="learn-card-text">{{ category.description }}</div>
        <div class="learn-card-count">{{ countText(category) }}</div>
      </button>
    </div>
  </q-page>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { CATEGORIES } from '../learn/index.js'

const router = useRouter()

function countText (category) {
  const count = category.cases.length
  if (category.id === 'cross') {
    return 'Practice'
  }
  if (count === 0) {
    return 'Coming soon'
  }
  return count === 1 ? '1 case' : `${count} cases`
}

function open (id) {
  if (id === 'cross') {
    router.push({ name: 'learn-cross' })
    return
  }
  router.push({ name: 'learn-category', params: { category: id } })
}
</script>

<style scoped>
.learn-page {
  padding: calc(env(safe-area-inset-top, 0px) + 24px) 16px 24px;
  max-width: 560px;
  margin: 0 auto;
}

.learn-title {
  margin: 0 0 8px;
  font-size: 28px;
  font-weight: 700;
}

.learn-description {
  margin: 0 0 24px;
  opacity: 0.75;
}

.learn-cards {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.learn-card {
  padding: 16px;
  text-align: left;
  color: inherit;
  border: 1px solid rgba(255, 255, 255, 0.28);
  border-radius: 12px;
  background: #343840;
  cursor: pointer;
}

.learn-card-name {
  font-size: 20px;
  font-weight: 700;
}

.learn-card-text {
  margin-top: 4px;
  font-size: 13px;
  opacity: 0.75;
}

.learn-card-count {
  margin-top: 8px;
  font-size: 12px;
  font-weight: 700;
  opacity: 0.9;
}
</style>