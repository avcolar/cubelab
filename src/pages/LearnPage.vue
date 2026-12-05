<template>
  <q-page class="learn-page">
    <h1 class="learn-title">Learn CFOP</h1>
    <p class="learn-description">
      Learn or train for CFOP: Cross, First Two Layers (F2L), Orient the Last Layer (OLL)
      and Permute the Last Layer (PLL). Choose a step, pick a case, and solve it on the cube.
    </p>

    <div class="section-label">Cross colour</div>
    <div class="swatches" role="group" aria-label="Cross colour">
      <button
        v-for="item in CROSS_COLOURS"
        :key="item.id"
        type="button"
        class="swatch"
        :class="{ 'swatch-on': crossColour === item.id }"
        :style="{ background: swatchColour(item) }"
        :aria-label="item.label"
        :aria-pressed="crossColour === item.id"
        @click="selectColour(item.id)"
      />
    </div>
    <div class="swatch-name">{{ selectedLabel }} cross, on the bottom face</div>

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
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { CATEGORIES } from '../learn/index.js'
import { CROSS_COLOURS, getCrossColour } from '../learn/orientation.js'
import { crossColour } from '../learn/settings.js'
import { THEME, toCssColor } from '../theme.js'

const router = useRouter()

const selectedLabel = computed(() => getCrossColour(crossColour.value).label)

function swatchColour (item) {
  return toCssColor(THEME.stickers[item.face])
}

function selectColour (id) {
  crossColour.value = id
}

function countText (category) {
  const count = category.cases.length
  if (count === 0) {
    return 'Coming soon'
  }
  return count === 1 ? '1 case' : `${count} cases`
}

function open (id) {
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

.section-label {
  font-size: 14px;
  font-weight: 700;
  opacity: 0.7;
  margin-bottom: 8px;
}

.swatches {
  display: flex;
  gap: 8px;
}

.swatch {
  width: 40px;
  height: 40px;
  border: 2px solid rgba(255, 255, 255, 0.28);
  border-radius: 12px;
  cursor: pointer;
}

.swatch-on {
  border-color: #ffffff;
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.4);
}

.swatch-name {
  margin: 8px 0 24px;
  font-size: 13px;
  opacity: 0.7;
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
  background: rgba(255, 255, 255, 0.12);
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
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