<template>
  <div class="overlay">
    <q-banner
      v-if="errorMessage !== ''"
      dense
      class="bg-negative text-white overlay-banner"
    >
      {{ errorMessage }}
    </q-banner>

    <div v-if="showNotation" class="pad pad-left">
      <div v-for="(row, rowIndex) in leftPad" :key="rowIndex" class="pad-row">
        <glass-btn
          v-for="item in row"
          :key="item.label"
          square
          :label="item.label"
          :aria-label="`Turn ${item.label}`"
          :disable="isBusy"
          @click="turn(item.move)"
        />
      </div>
    </div>

    <div v-if="showNotation" class="pad pad-right">
      <div v-for="(row, rowIndex) in rightPad" :key="rowIndex" class="pad-row">
        <glass-btn
          v-for="item in row"
          :key="item.label"
          square
          :label="item.label"
          :aria-label="`Turn ${item.label}`"
          :disable="isBusy"
          @click="turn(item.move)"
        />
      </div>
    </div>

    <div class="group group-bottom">
      <glass-btn
        v-if="showScramble"
        square
        icon="shuffle"
        aria-label="Scramble"
        title="Scramble"
        @click="emit('scramble')"
      />
      <glass-btn
        v-if="showShuffle"
        square
        icon="shuffle"
        aria-label="Shuffle"
        title="Shuffle"
        :disable="isBusy"
        @click="shuffle()"
      />
      <glass-btn
        square
        icon="3d_rotation"
        aria-label="Free look"
        title="Free look"
        :active="freeLook"
        :aria-pressed="freeLook"
        @click="freeLook = !freeLook"
      />
      <glass-btn
        square
        icon="undo"
        aria-label="Undo"
        title="Undo"
        :disable="!canUndo"
        @click="undo()"
      />
      <glass-btn
        square
        icon="dialpad"
        aria-label="Notation buttons"
        title="Notation buttons"
        :active="showNotation"
        :aria-pressed="showNotation"
        @click="showNotation = !showNotation"
      />
      <glass-btn
        v-if="showReset"
        square
        icon="restart_alt"
        aria-label="Reset"
        title="Reset"
        @click="emit('reset')"
      />
    </div>
  </div>
</template>

<script setup>
import { inject, ref } from 'vue'
import GlassBtn from './GlassBtn.vue'

defineProps({
  showShuffle: { type: Boolean, default: true },
  // Shows a button beside Realign that emits 'scramble' (the parent decides what that does).
  showScramble: { type: Boolean, default: false },
  // Shows a button after the notation toggle that emits 'reset' (the parent decides what that does).
  showReset: { type: Boolean, default: false }
})
const emit = defineEmits(['scramble', 'reset'])

const cube = inject('cube')
if (cube === undefined) {
  throw new Error('ControlPanel requires a cube provided by an ancestor component.')
}

const {
  isBusy,
  canUndo,
  freeLook,
  errorMessage,
  turn,
  shuffle,
  undo
} = cube

const showNotation = ref(false)

const leftPad = [
  [
    { label: "U'", move: { face: 'U', turns: -1 } },
    { label: "F'", move: { face: 'F', turns: -1 } }
  ],
  [
    { label: "L'", move: { face: 'L', turns: -1 } },
    { label: 'L', move: { face: 'L', turns: 1 } }
  ],
  [{ label: 'D', move: { face: 'D', turns: 1 } }]
]

const rightPad = [
  [
    { label: 'U', move: { face: 'U', turns: 1 } },
    { label: 'F', move: { face: 'F', turns: 1 } }
  ],
  [
    { label: "R'", move: { face: 'R', turns: -1 } },
    { label: 'R', move: { face: 'R', turns: 1 } }
  ],
  [{ label: "D'", move: { face: 'D', turns: -1 } }]
]
</script>

<style scoped>
.overlay {
  --tile-size: 44px;
  --gap: 4px;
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
  gap: var(--gap);
  max-width: calc(100% - 16px);
}

.group-bottom {
  bottom: calc(env(safe-area-inset-bottom, 0px) + var(--edge));
}

.pad {
  position: absolute;
  bottom: calc(env(safe-area-inset-bottom, 0px) + var(--edge) + var(--tile-size) + 8px);
  display: flex;
  flex-direction: column;
  gap: var(--gap);
}

.pad-left {
  left: calc(env(safe-area-inset-left, 0px) + 8px);
  align-items: flex-start;
}

.pad-right {
  right: calc(env(safe-area-inset-right, 0px) + 8px);
  align-items: flex-end;
}

.pad-row {
  display: flex;
  gap: var(--gap);
}
</style>