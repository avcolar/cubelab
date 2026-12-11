<template>
  <svg
    v-if="pattern !== null"
    class="case-pattern"
    :width="size"
    :height="size"
    :viewBox="`0 0 ${pattern.w} ${pattern.h}`"
    aria-hidden="true"
  >
    <polygon v-for="(q, i) in pattern.polys ?? []" :key="`p${i}`" :points="q.points" :fill="q.c" stroke="#121418" stroke-width="0.6" stroke-linejoin="round" />
    <rect v-for="(r, i) in pattern.rects" :key="i" :x="r.x" :y="r.y" :width="r.w" :height="r.h" :fill="r.c" rx="1.5" />
    <g v-for="(a, i) in pattern.arrows ?? []" :key="`a${i}`">
      <line :x1="a.line[0]" :y1="a.line[1]" :x2="a.line[2]" :y2="a.line[3]" :stroke="arrow" stroke-width="1.5" stroke-linecap="round" />
      <polygon v-for="(h, j) in a.heads" :key="j" :points="h" :fill="arrow" :stroke="arrow" stroke-width="1.5" stroke-linejoin="round" />
    </g>
  </svg>
</template>

<script setup>
import { computed } from 'vue'
import { getPattern } from '../learn/pattern.js'
import { THEME, toCssColor } from '../theme.js'

const arrow = toCssColor(THEME.patternArrow)

const props = defineProps({
  categoryId: { type: String, required: true },
  caseItem: { type: Object, required: true },
  size: { type: [Number, String], default: 72 }
})

const pattern = computed(() => getPattern(props.categoryId, props.caseItem))
</script>

<style scoped>
.case-pattern {
  display: block;
}
</style>
