<template>
  <q-layout view="hHh lpR fFf" class="app-root" :style="rootVars">
    <q-page-container>
      <router-view />
    </q-page-container>

    <q-footer class="nav-footer">
      <q-tabs
        align="justify"
        no-caps
        active-color="white"
        indicator-color="white"
        class="text-white"
      >
        <q-route-tab to="/" exact name="home" icon="sports_esports" />
        <q-route-tab to="/timer" name="timer" icon="timer" />
        <q-route-tab to="/learn" name="learn" icon="fitness_center" />
      </q-tabs>
    </q-footer>
  </q-layout>
</template>

<script setup>
import { THEME, toCssColor } from "../theme.js";

const rootVars = {
  background: toCssColor(THEME.background),
  color: "#ffffff",
  "--glass-bg": THEME.glass.background,
  "--glass-border": THEME.glass.border,
};
</script>

<style scoped>
.nav-footer {
  background: var(--glass-bg);
  border-top: 1px solid var(--glass-border);
  color: #ffffff;
  /* The Android WebView already sits above the system nav bar; Quasar's own safe-area padding would add a second gap. */
  --q-safe-area-inset-bottom: 0px;
}
</style>
