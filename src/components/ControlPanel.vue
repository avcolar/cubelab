<template>
  <div class="overlay" :style="tileVars">
    <q-banner
      v-if="errorMessage !== ''"
      dense
      class="bg-negative text-white overlay-banner"
    >
      {{ errorMessage }}
    </q-banner>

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
      <q-btn
        v-for="item in labelItems"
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

const labelItems = [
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
</script>

<style scoped>
.overlay {
  --tile-size: 44px;
  --nav-gap: 8px;
  --edge: 12px;
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.overlay-banner {
  position: absolute;
  top: calc(env(safe-area-inset-top, 0px) + 8px);
  left: 8px;
  right: 8px;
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
  max-width: calc(100% - 128px);
}

.group-bottom {
  bottom: calc(env(safe-area-inset-bottom, 0px) + var(--edge));
}

.nav {
  position: absolute;
  display: flex;
  flex-direction: column;
  gap: var(--nav-gap);
}

.nav-left {
  left: calc(env(safe-area-inset-left, 0px) + 8px);
  bottom: calc(env(safe-area-inset-bottom, 0px) + var(--edge) + var(--tile-size) + var(--nav-gap));
}

.nav-right {
  right: calc(env(safe-area-inset-right, 0px) + 8px);
  bottom: calc(env(safe-area-inset-bottom, 0px) + var(--edge));
}

.tile {
  width: var(--tile-size);
  height: var(--tile-size);
  min-width: var(--tile-size);
  min-height: var(--tile-size);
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