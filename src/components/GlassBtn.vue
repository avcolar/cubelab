<template>
  <q-btn
    class="glass-btn"
    :class="{ 'glass-btn--on': active, 'glass-btn--square': square }"
    :style="vars"
    unelevated
    dense
    no-caps
  />
</template>

<script setup>
import { THEME } from '../theme.js'

defineProps({
  active: { type: Boolean, default: false },
  square: { type: Boolean, default: false }
})

const vars = {
  '--glass-bg': THEME.glass.background,
  '--glass-bg-on': THEME.glass.backgroundOn,
  '--glass-border': THEME.glass.border,
  '--glass-fg': THEME.glass.foreground,
  '--glass-radius': THEME.glass.radius,
  '--glass-blur': THEME.glass.blur
}
</script>

<style scoped>
.glass-btn {
  min-width: var(--tile-size, 44px);
  height: var(--tile-size, 44px);
  min-height: var(--tile-size, 44px);
  padding: 0 16px;
  border: 1px solid var(--glass-border);
  border-radius: var(--glass-radius);
  background: var(--glass-bg);
  color: var(--glass-fg);
  -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(1.4);
  backdrop-filter: blur(var(--glass-blur)) saturate(1.4);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 4px 12px rgba(0, 0, 0, 0.35);
  font-weight: 700;
  pointer-events: auto;
}

.glass-btn--square {
  width: var(--tile-size, 44px);
  padding: 0;
}

.glass-btn--on {
  background: var(--glass-bg-on);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.5),
    inset 0 -3px 0 var(--glass-fg),
    0 4px 12px rgba(0, 0, 0, 0.35);
}
</style>