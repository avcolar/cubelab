<template>
  <div class="overlay">
    <q-banner
      v-if="errorMessage !== ''"
      dense
      class="bg-negative text-white overlay-banner"
    >
      {{ errorMessage }}
    </q-banner>

    <div class="overlay-group overlay-top">
      <q-btn
        v-for="item in styleItems"
        :key="item.value"
        round
        dense
        unelevated
        text-color="white"
        :icon="item.icon"
        :color="style === item.value ? 'primary' : 'grey-9'"
        :aria-label="item.label"
        :title="item.label"
        :aria-pressed="style === item.value"
        @click="setStyle(item.value)"
      />
      <q-separator vertical class="overlay-separator" />
      <q-btn
        v-for="item in toggleItems"
        :key="item.key"
        round
        dense
        unelevated
        text-color="white"
        :icon="item.icon"
        :color="item.isOn() ? 'primary' : 'grey-9'"
        :aria-label="item.label"
        :title="item.label"
        :aria-pressed="item.isOn()"
        @click="item.toggle()"
      />
    </div>

    <div class="overlay-group overlay-bottom">
      <q-btn
        round
        unelevated
        color="primary"
        icon="center_focus_strong"
        aria-label="Realign"
        title="Realign"
        @click="realign()"
      />
      <q-btn
        round
        unelevated
        color="primary"
        icon="shuffle"
        aria-label="Shuffle"
        title="Shuffle"
        :disable="isBusy"
        @click="shuffle()"
      />
      <q-btn
        round
        unelevated
        color="primary"
        icon="undo"
        aria-label="Undo"
        title="Undo"
        :disable="!canUndo"
        @click="undo()"
      />
      <q-btn
        round
        unelevated
        color="primary"
        icon="play_arrow"
        aria-label="Demo"
        title="Demo"
        :disable="isBusy"
        @click="demo()"
      />
    </div>
  </div>
</template>

<script setup>
import { inject } from 'vue'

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
  demo,
  realign
} = cube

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
  top: 64px;
  left: 8px;
  right: 8px;
  pointer-events: auto;
}

.overlay-group {
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 8px;
  max-width: calc(100% - 16px);
  padding: 6px 8px;
  border-radius: 28px;
  background: rgba(21, 23, 28, 0.72);
  pointer-events: auto;
}

.overlay-top {
  top: 8px;
}

.overlay-bottom {
  bottom: 16px;
}

.overlay-separator {
  align-self: stretch;
  margin: 4px 0;
}
</style>