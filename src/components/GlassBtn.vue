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
  '--glass-fg': THEME.glass.foreground,
  '--glass-radius': THEME.glass.radius
}
</script>

<style scoped>
.glass-btn {
  min-width: var(--tile-size, 44px);
  height: var(--tile-size, 44px);
  min-height: var(--tile-size, 44px);
  padding: 0 16px;
  border: 0;
  border-radius: var(--glass-radius);
  background: var(--glass-bg);
  color: var(--glass-fg);
  box-shadow: none;
  font-weight: 700;
  pointer-events: auto;
}

.glass-btn--square {
  width: var(--tile-size, 44px);
  padding: 0;
}

.glass-btn--on {
  background: var(--glass-bg-on);
  box-shadow: none;
}
</style>