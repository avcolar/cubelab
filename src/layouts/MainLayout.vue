<template>
  <q-layout view="hHh lpR fFf" class="app-root" :style="rootVars">
    <q-page-container>
      <router-view v-slot="{ Component }">
        <keep-alive include="HomePage">
          <component :is="Component" />
        </keep-alive>
      </router-view>
    </q-page-container>

    <q-footer class="nav-footer">
      <q-tabs
        align="justify"
        no-caps
        active-color="white"
        class="text-white"
      >
        <q-route-tab :ripple="false" to="/" exact name="home" :icon="icon('/', 'sports_esports')" />
        <q-route-tab :ripple="false" to="/timer" name="timer" :icon="icon('/timer', 'timer')" />
        <q-route-tab :ripple="false" to="/learn" name="learn" :icon="icon('/learn', 'fitness_center')" />
      </q-tabs>
    </q-footer>
  </q-layout>
</template>

<script setup>
import { useRoute } from "vue-router";
import { THEME, toCssColor } from "../theme.js";

const route = useRoute();
// Active tab: Rounded, inactive: Outlined.
const icon = (path, name) =>
  ((path === "/" ? route.path === "/" : route.path.startsWith(path)) ? "r_" : "o_") + name;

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
  /* Use env() only. Capacitor SystemBars: in passthrough mode (WebView >= 139 and
     viewport-fit=cover) env() is the real nav-bar height; otherwise it pads the decor
     view and zeroes env(), so env() adapts to both. Quasar's default reads the injected
     --safe-area-inset-bottom, which caused the old double gap, so bypass it. */
  --q-safe-area-inset-bottom: env(safe-area-inset-bottom, 0px);
}

.nav-footer :deep(.q-tab__indicator) {
  display: none;
}
</style>
