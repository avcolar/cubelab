<template>
  <q-page class="timer-page">
    <div class="timer-display" :class="{ 'timer-running': running }">
      {{ displayText }}
    </div>

    <div class="timer-actions">
      <glass-btn
        :label="running ? 'Stop' : 'Start'"
        :active="running"
        @click="toggle()"
      />
      <glass-btn
        label="Reset"
        :disable="running || elapsedMs === 0"
        @click="reset()"
      />
      <glass-btn
        label="Clear all"
        :disable="running || times.length === 0"
        @click="clearTimes()"
      />
    </div>

    <div class="timer-heading">Recorded times</div>
    <p v-if="times.length === 0" class="timer-empty">No times recorded yet.</p>
    <ul v-else class="time-list">
      <li
        v-for="(entry, index) in times"
        :key="entry.id"
        class="time-item"
        :class="{ 'time-best': entry.ms === bestMs }"
      >
        <span class="time-number">#{{ times.length - index }}</span>
        <span class="time-value">{{ formatDuration(entry.ms) }}</span>
        <span v-if="entry.ms === bestMs" class="time-badge">Best</span>
      </li>
    </ul>
  </q-page>
</template>

<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import GlassBtn from '../components/GlassBtn.vue'
import { formatDuration } from '../timer/duration.js'

const running = ref(false)
const elapsedMs = ref(0)
const times = ref([])

let startTime = 0
let frameId = 0
let nextId = 1

const displayText = computed(() => formatDuration(elapsedMs.value))
const bestMs = computed(() => {
  return times.value.length === 0 ? null : Math.min(...times.value.map((entry) => entry.ms))
})

function tick (now) {
  elapsedMs.value = Math.max(0, now - startTime)
  frameId = requestAnimationFrame(tick)
}

function start () {
  startTime = performance.now()
  elapsedMs.value = 0
  running.value = true
  frameId = requestAnimationFrame(tick)
}

function stop () {
  cancelAnimationFrame(frameId)
  elapsedMs.value = Math.max(0, performance.now() - startTime)
  running.value = false
  times.value = [{ id: nextId, ms: elapsedMs.value }, ...times.value]
  nextId += 1
}

function toggle () {
  if (running.value) {
    stop()
  } else {
    start()
  }
}

function reset () {
  elapsedMs.value = 0
}

function clearTimes () {
  times.value = []
}

onBeforeUnmount(() => {
  cancelAnimationFrame(frameId)
})
</script>

<style scoped>
.timer-page {
  padding: 24px 16px calc(env(safe-area-inset-bottom, 0px) + 16px);
  max-width: 480px;
  margin: 0 auto;
}

.timer-display {
  font-size: 64px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  text-align: center;
  padding: 32px 0 24px;
}

.timer-running {
  color: #ffd600;
}

.timer-actions {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px;
}

.timer-heading {
  margin: 32px 0 8px;
  font-size: 14px;
  font-weight: 700;
  opacity: 0.7;
}

.timer-empty {
  opacity: 0.6;
}

.time-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.time-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  margin-bottom: 4px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.06);
}

.time-best {
  border-color: rgba(255, 214, 0, 0.6);
}

.time-number {
  width: 48px;
  opacity: 0.6;
}

.time-value {
  flex: 1;
  font-size: 18px;
  font-variant-numeric: tabular-nums;
}

.time-badge {
  font-size: 12px;
  font-weight: 700;
  color: #ffd600;
}
</style>