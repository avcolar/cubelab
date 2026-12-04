<template>
  <div class="overlay" :style="tileVars">
    <q-banner
      v-if="errorMessage !== ''"
      dense
      class="bg-negative text-white overlay-banner"
    >
      {{ errorMessage }}
    </q-banner>

    <div class="group group-top">
      <q-btn
        v-for="item in styleItems"
        :key="item.value"
        class="tile"
        :class="{ 'tile-on': style === item.value }"
        unelevated
        dense
        :icon="item.icon"
        :aria-label="item.label"
        :title="item.label"
        :aria-pressed="style === item.value"
        @click="setStyle(item.value)"
      />
      <div class="group-gap" />
      <q-btn
        v-for="item in toggleItems"
        :key="item.key"
        class="tile"
        :class="{ 'tile-on': item.isOn() }"
        unelevated
        dense
        :icon="item.icon"
        :aria-label="item.label"
        :title="item.label"
        :aria-pressed="item.isOn()"
        @click="item.toggle()"
      />
    </div>

    <div class="nav nav-left">
      <q-btn
        class="tile"
        unelevated
        dense
        icon="arrow_back"
        aria-label="Rotate cube left"
        title="Rotate cube left"
        :disable="isBusy"
        @click="rotateView('left')"
      />
    </div>

    <div class="nav nav-right">
      <q-btn
        class="tile"
        unelevated
        dense
        icon="arrow_upward"
        aria-label="Rotate cube up"
        title="Rotate cube up"
        :disable="isBusy"
        @click="rotateView('up')"
      />
      <q-btn
        class="tile"
        unelevated
        dense
        icon="arrow_forward"
        aria-label="Rotate cube right"
        title="Rotate cube right"
        :disable="isBusy"
        @click="rotateView('right')"
      />
      <q-btn
        class="tile"
        unelevated
        dense
        icon="arrow_downward"
        aria-label="Rotate cube down"
        title="Rotate cube down"
        :disable="isBusy"
        @click="rotateView('down')"
      />
    </div>

    <div class="group group-bottom">
      <q-btn
        class="tile"
        unelevated
        dense
        icon="center_focus_strong"
        aria-label="Realign"
        title="Realign"
        @click="realign()"
      />
      <q-btn
        class="tile"
        unelevated
        dense
        icon="shuffle"
        aria-label="Shuffle"
        title="Shuffle"
        :disable="isBusy"
        @click="shuffle()"
      />
      <q-btn
        class="tile"
        unelevated
        dense
        icon="undo"
        aria-label="Undo"
        title="Undo"
        :disable="!canUndo"
        @click="undo()"
      />
    </div>
  </div>
</template>

<script setup>
import { inject } from 'vue'
import { THEME } from '../theme.js'

const cube = inject('cube')
if (cube === undefined) {
  throw new Error('ControlPanel requires a cube provided by an ancestor component.')
}

const {
  style,
  filters,
  highlightWhites,
  showNumbers,
  showFaces,
  isBusy,
  canUndo,
  errorMessage,
  shuffle,
  undo,
  realign,
  rotateView
} = cube

const tileVars = {
  '--tile-bg': THEME.tile.background,
  '--tile-bg-on': THEME.tile.backgroundOn,
  '--tile-fg': THEME.tile.foreground
}

const styleItems = [
  { value: 'grid', label: 'Grid style', icon: 'grid_on' },
  { value: 'glass', label: 'Glass style', icon: 'blur_on' }
]

const toggleItems = [
  {
    key: 'centers',
    label: 'Centers',
    icon: 'adjust',
    isOn: () => filters.centers,
    toggle: () => { filters.centers = !filters.centers }
  },
  {
    key: 'edges',
    label: 'Edges',
    icon: 'linear_scale',
    isOn: () => filters.edges,
    toggle: () => { filters.edges = !filters.edges }
  },
  {
    key: 'corners',
    label: 'Corners',
    icon: 'crop_square',
    isOn: () => filters.corners,
    toggle: () => { filters.corners = !filters.corners }
  },
  {
    key: 'whites',
    label: 'Whites (highlight)',
    icon: 'highlight',
    isOn: () => highlightWhites.value,
    toggle: () => { highlightWhites.value = !highlightWhites.value }
  },
  {
    key: 'numbers',
    label: 'Numbers',
    icon: 'tag',
    isOn: () => showNumbers.value,
    toggle: () => { showNumbers.value = !showNumbers.value }
  },
  {
    key: 'faces',
    label: 'Faces',
    icon: 'text_fields',
    isOn: () => showFaces.value,
    toggle: () => { showFaces.value = !showFaces.value }
  }
]

function setStyle (value) {
  style.value = value
}
</script>

<style scoped>
.overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.overlay-banner {
  position: absolute;
  left: 8px;
  right: 8px;
  bottom: calc(env(safe-area-inset-bottom, 0px) + 72px);
  pointer-events: auto;
}

.group {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 4px;
  max-width: calc(100% - 16px);
}

.group-top {
  top: calc(env(safe-area-inset-top, 0px) + 8px);
}

.group-bottom {
  bottom: calc(env(safe-area-inset-bottom, 0px) + 12px);
}

.group-gap {
  width: 8px;
}

.nav {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.nav-left {
  left: calc(env(safe-area-inset-left, 0px) + 8px);
}

.nav-right {
  right: calc(env(safe-area-inset-right, 0px) + 8px);
}

.tile {
  width: 44px;
  height: 44px;
  min-width: 44px;
  min-height: 44px;
  padding: 0;
  border-radius: 0;
  background: var(--tile-bg);
  color: var(--tile-fg);
  pointer-events: auto;
}

.tile-on {
  background: var(--tile-bg-on);
  box-shadow: inset 0 -3px 0 var(--tile-fg);
}
</style>