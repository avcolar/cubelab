<template>
  <q-page class="timer-page">
    <div
      class="timer-root"
      :style="vars"
      @pointerdown="onPointerDown"
      @pointerup="onPointerUp"
      @pointercancel="onPointerCancel"
      @contextmenu.prevent
    >
      <div class="timer-zone">
        <div ref="displayEl" class="timer-display" :class="`timer-${phase}`">
          {{ displayText }}
        </div>
        <div class="timer-hint">{{ hintText }}</div>
      </div>

      <div class="times" data-no-timer>
        <div class="times-head">
          <span class="times-title">Recorded times</span>
          <glass-btn
            label="Clear all"
            :disable="times.length === 0"
            @click="clearTimes()"
          />
        </div>
        <p v-if="times.length === 0" class="times-empty">No times recorded yet.</p>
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
      </div>

      <div v-if="locked" class="stop-layer" />
    </div>
  </q-page>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import GlassBtn from '../components/GlassBtn.vue'
import { THEME, toCssColor } from '../theme.js'
import { formatDuration, isValidStop } from '../timer/duration.js'
import { loadTimes, saveTimes } from '../timer/storage.js'

const HOLD_MS = 300

// phase: idle -> holding -> ready -> running -> settling -> idle
const phase = ref('idle')
const elapsedMs = ref(0)
const displayEl = ref(null)
const times = ref(loadTimes())

const vars = {
  '--timer-holding': toCssColor(THEME.stickers.R),
  '--timer-ready': toCssColor(THEME.stickers.F)
}

let startTime = 0
let frameId = 0
let holdTimer = 0
let activePointer = null
let nextId = times.value.reduce((max, entry) => Math.max(max, entry.id), 0) + 1

const displayText = computed(() => formatDuration(elapsedMs.value))
const locked = computed(() => phase.value === 'running' || phase.value === 'settling')
const bestMs = computed(() => {
  return times.value.length === 0 ? null : Math.min(...times.value.map((entry) => entry.ms))
})
const hintText = computed(() => {
  switch (phase.value) {
    case 'holding': return 'Keep holding...'
    case 'ready': return 'Release to start'
    case 'running': return 'Touch anywhere to stop'
    case 'settling': return ''
    default: return 'Hold the screen until the time turns green, release to start, touch to stop.'
  }
})

function tick (now) {
  // Written straight to the element: no reactive state changes at 60fps.
  displayEl.value.textContent = formatDuration(Math.max(0, now - startTime))
  frameId = requestAnimationFrame(tick)
}

function startTimer () {
  startTime = performance.now()
  elapsedMs.value = 0
  phase.value = 'running'
  frameId = requestAnimationFrame(tick)
}

function stopTimer () {
  cancelAnimationFrame(frameId)
  elapsedMs.value = Math.max(0, performance.now() - startTime)
  times.value = [{ id: nextId, ms: elapsedMs.value }, ...times.value]
  nextId += 1
}

function capture (event) {
  try {
    event.currentTarget.setPointerCapture(event.pointerId)
  } catch {
    // Capture is optional; the gesture still works while the pointer stays on the page.
  }
}

function release (event) {
  try {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  } catch {
    // Releasing capture is best effort.
  }
}

function onPointerDown (event) {
  if (activePointer !== null) {
    return // a second pointer is ignored
  }
  if (event.pointerType === 'mouse' && event.button !== 0) {
    return
  }
  if (phase.value === 'running') {
    if (!isValidStop(performance.now() - startTime)) {
      return // too soon after the start: accidental touch
    }
    activePointer = event.pointerId
    capture(event)
    stopTimer()
    phase.value = 'settling' // ignore the rest of this touch
    return
  }
  if (event.target instanceof Element && event.target.closest('[data-no-timer]') !== null) {
    return
  }
  activePointer = event.pointerId
  capture(event)
  phase.value = 'holding'
  holdTimer = window.setTimeout(() => {
    if (phase.value === 'holding') {
      phase.value = 'ready'
      elapsedMs.value = 0
    }
  }, HOLD_MS)
}

function onPointerUp (event) {
  if (event.pointerId !== activePointer) {
    return
  }
  window.clearTimeout(holdTimer)
  activePointer = null
  release(event)
  if (phase.value === 'ready') {
    startTimer()
  } else {
    phase.value = 'idle' // released too early, or the touch that stopped the timer ended
  }
}

function onPointerCancel (event) {
  if (event.pointerId !== activePointer) {
    return
  }
  window.clearTimeout(holdTimer)
  activePointer = null
  release(event)
  if (phase.value !== 'running') {
    phase.value = 'idle'
  }
}

watch(times, (value) => saveTimes(value), { deep: true })

function clearTimes () {
  times.value = []
}

onBeforeUnmount(() => {
  cancelAnimationFrame(frameId)
  window.clearTimeout(holdTimer)
})
</script>

<style scoped>
.timer-page {
  position: relative;
}

.timer-root {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  flex-direction: column;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  touch-action: none;
}

.timer-zone {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: calc(env(safe-area-inset-top, 0px) + 16px) 16px 16px;
}

.timer-display {
  font-size: 72px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.timer-holding {
  color: var(--timer-holding);
}

.timer-ready {
  color: var(--timer-ready);
}

.timer-hint {
  margin-top: 12px;
  min-height: 1.4em;
  text-align: center;
  opacity: 0.65;
}

.times {
  flex: 0 1 38%;
  overflow-y: auto;
  touch-action: pan-y;
  padding: 0 16px 8px;
  max-width: 480px;
  width: 100%;
  margin: 0 auto;
}

.times-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.times-title {
  font-size: 14px;
  font-weight: 700;
  opacity: 0.7;
}

.times-empty {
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

.stop-layer {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 10;
}
</style>