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
        <q-route-tab to="/" exact name="home" icon="home" label="Home" />
        <q-route-tab to="/timer" name="timer" icon="timer" label="Timer" />
        <q-route-tab to="/learn" name="learn" icon="school" label="Learn" />
      </q-tabs>
    </q-footer>
  </q-layout>
</template>

<script setup>
import { THEME, toCssColor } from '../theme.js'

const rootVars = {
  background: toCssColor(THEME.background),
  color: '#ffffff',
  '--glass-bg': THEME.glass.background,
  '--glass-border': THEME.glass.border,
  '--glass-blur': THEME.glass.blur
}
</script>

<style scoped>
.nav-footer {
  background: var(--glass-bg);
  border-top: 1px solid var(--glass-border);
  -webkit-backdrop-filter: blur(var(--glass-blur));
  backdrop-filter: blur(var(--glass-blur));
  padding-bottom: env(safe-area-inset-bottom, 0px);
  color: #ffffff;
}
</style>