<template>
  <svg
    v-if="pattern !== null"
    class="case-pattern"
    width="72"
    height="72"
    :viewBox="`0 0 ${pattern.w} ${pattern.h}`"
    aria-hidden="true"
  >
    <polygon v-for="(q, i) in pattern.polys ?? []" :key="`p${i}`" :points="q.points" :fill="q.c" stroke="#121418" stroke-width="0.6" stroke-linejoin="round" />
    <rect v-for="(r, i) in pattern.rects" :key="i" :x="r.x" :y="r.y" :width="r.w" :height="r.h" :fill="r.c" rx="1.5" />
  </svg>
</template>

<script setup>
import { computed } from 'vue'
import { getPattern } from '../learn/pattern.js'

const props = defineProps({
  categoryId: { type: String, required: true },
  caseItem: { type: Object, required: true }
})

const pattern = computed(() => getPattern(props.categoryId, props.caseItem))
</script>

<style scoped>
.case-pattern {
  display: block;
}
</style>
