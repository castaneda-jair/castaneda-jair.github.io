<script setup lang="ts">
import { defineAsyncComponent, onBeforeUnmount, onMounted, ref } from 'vue';

const PixelSnow = defineAsyncComponent(() => import('./vendor/PixelSnow.vue'));
const calendar = new Intl.DateTimeFormat('en-US', { month: 'numeric', timeZone: 'America/Lima' });
const visible = ref(false);
const reducedMotion = ref(false);
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
let timer: ReturnType<typeof setTimeout> | undefined;

function syncSeason() {
 const now = Date.now();
 visible.value = calendar.format(now) === '12';
 clearTimeout(timer);
 // Check again at the next minute boundary, including the change of month.
 timer = setTimeout(syncSeason, 60_000 - now % 60_000);
}

function syncMotionPreference() {
 reducedMotion.value = motionPreference.matches;
}

onMounted(() => {
 syncMotionPreference();
 syncSeason();
 motionPreference.addEventListener('change', syncMotionPreference);
 document.addEventListener('visibilitychange', syncSeason);
});
onBeforeUnmount(() => {
 clearTimeout(timer);
 motionPreference.removeEventListener('change', syncMotionPreference);
 document.removeEventListener('visibilitychange', syncSeason);
});
</script>

<template>
 <div v-if="visible" data-december-snow aria-hidden="true" class="pointer-events-none overflow-hidden">
  <PixelSnow
   :key="reducedMotion ? 'still' : 'animated'"
   color="#eee7ff"
   :density="0.2"
   :speed="0.5"
   :pixel-size="1"
   :brightness="0.88"
   :glow="0.35"
   :opacity="0.6"
   :fade="0.32"
   :dpr="1"
   :intro="false"
   :mouse-interaction="false"
  />
 </div>
</template>
