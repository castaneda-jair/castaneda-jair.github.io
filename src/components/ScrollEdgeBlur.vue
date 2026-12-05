<script setup lang="ts">
defineProps<{ edge: 'top' | 'bottom' }>();
</script>

<template>
 <div
  aria-hidden="true"
  :data-scroll-edge="edge"
  :style="{ '--blur-direction': edge === 'top' ? 'to bottom' : 'to top' }"
  class="scroll-edge pointer-events-none absolute right-0 z-10 hidden h-16 w-full max-w-[20rem] lg:block"
 >
  <div class="scroll-edge__blur scroll-edge__blur--soft"></div>
  <div class="scroll-edge__blur scroll-edge__blur--medium"></div>
  <div class="scroll-edge__blur scroll-edge__blur--strong"></div>
 </div>
</template>

<style scoped>
.scroll-edge__blur {
 position: absolute;
 inset: 0;
 backdrop-filter: blur(var(--blur-radius));
 mask-image: linear-gradient(var(--blur-direction), #000, transparent var(--blur-end));
}

.scroll-edge__blur--soft {
 --blur-radius: 2px;
 --blur-end: 100%;
}

.scroll-edge__blur--medium {
 --blur-radius: 5px;
 --blur-end: 72%;
}

.scroll-edge__blur--strong {
 --blur-radius: 9px;
 --blur-end: 42%;
}

.scroll-edge::after {
 position: absolute;
 inset: 0;
 background: linear-gradient(var(--blur-direction), color-mix(in srgb, var(--color-ink) 82%, transparent), transparent);
 content: '';
}
</style>
