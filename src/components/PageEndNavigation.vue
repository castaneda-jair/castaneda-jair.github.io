<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import Icon from './Icon.vue';

defineProps<{ label: string }>();
const emit = defineEmits<{ advance: [] }>();
const atEnd = ref(false);
const showArrow = ref(false);
const pull = ref(0);
const swipeDistance = 280;
const scrollDistance = 215.28;
const scrollDuration = 418.6;
let lastScrollAt: number | undefined;
let idleTimer: ReturnType<typeof setTimeout> | undefined;
let listeners: AbortController | undefined;
let resizeObserver: ResizeObserver | undefined;
let lastTouch: Touch | undefined;
let advanced = false;

function resetPull() {
 clearTimeout(idleTimer);
 showArrow.value = false;
 pull.value = 0;
 lastScrollAt = undefined;
}

function updateEnd() {
 const page = document.scrollingElement;
 if (!page) return;
 const scrollable = page.scrollHeight - page.clientHeight;
 atEnd.value = scrollable > 2 && scrollable - page.scrollTop <= 2;
 if (!atEnd.value) resetPull();
}

function canScrollWithin(target: EventTarget | null) {
 let element = target instanceof Element ? target : null;
 while (element && element !== document.scrollingElement) {
  if (element.scrollHeight - element.clientHeight - element.scrollTop > 2 && /^(auto|scroll)$/.test(getComputedStyle(element).overflowY)) return true;
  element = element.parentElement;
 }
 return false;
}

function advance() {
 if (advanced) return;
 advanced = true;
 emit('advance');
}

function pullPastEnd(delta: number, target: EventTarget | null, touch = false) {
 if (delta < 0) {
  resetPull();
  return;
 }
 if (!delta || advanced) return;
 updateEnd();
 if (!atEnd.value || document.querySelector('dialog[open]') || canScrollWithin(target)) return;

 showArrow.value = true;
 let increment = delta / swipeDistance;
 if (!touch) {
  const now = performance.now();
  const elapsed = lastScrollAt === undefined ? 100 : now - lastScrollAt;
  lastScrollAt = now;
  // Limit both wheel spikes and dense bursts of events from a trackpad.
  increment = Math.min(delta / scrollDistance, 72 / scrollDistance, elapsed / scrollDuration);
 }
 pull.value = Math.min(1, pull.value + increment);
 clearTimeout(idleTimer);
 if (pull.value >= 1) {
  if (!touch) advance();
 } else {
  idleTimer = setTimeout(resetPull, 900);
 }
}

function onKeydown(event: KeyboardEvent) {
 if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
 if (!['ArrowDown', 'PageDown', ' '].includes(event.key)) return;
 if (event.target instanceof Element && event.target.closest('button, a, input, textarea, select, summary, [contenteditable]')) return;
 pullPastEnd(60, event.target);
}

function onWheel(event: WheelEvent) {
 if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
 const factor = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1;
 pullPastEnd(event.deltaY * factor, event.target);
}

function trackTouch(event: TouchEvent) {
 lastTouch = event.touches.length === 1 ? event.touches[0] : undefined;
}

function onTouchMove(event: TouchEvent) {
 const previous = lastTouch;
 trackTouch(event);
 if (!previous || !lastTouch || previous.identifier !== lastTouch.identifier) return;
 const delta = previous.clientY - lastTouch.clientY;
 if (Math.abs(delta) > Math.abs(previous.clientX - lastTouch.clientX)) pullPastEnd(delta, event.target, true);
}

function onTouchEnd(event: TouchEvent) {
 trackTouch(event);
 if (event.touches.length) return;
 if (pull.value >= 1) advance();
 else resetPull();
}

onMounted(() => {
 updateEnd();
 listeners = new AbortController();
 const options = { passive: true, signal: listeners.signal };
 window.addEventListener('scroll', updateEnd, options);
 window.addEventListener('resize', updateEnd, options);
 window.addEventListener('wheel', onWheel, options);
 window.addEventListener('keydown', onKeydown, options);
 window.addEventListener('touchstart', trackTouch, options);
 window.addEventListener('touchmove', onTouchMove, options);
 window.addEventListener('touchend', onTouchEnd, options);
 window.addEventListener('touchcancel', () => {
  lastTouch = undefined;
  resetPull();
 }, options);
 resizeObserver = new ResizeObserver(updateEnd);
 resizeObserver.observe(document.body);
});
onBeforeUnmount(() => {
 listeners?.abort();
 resizeObserver?.disconnect();
 resetPull();
});
</script>

<template>
 <Transition name="end-arrow">
 <button
  v-if="atEnd && showArrow"
  type="button"
  :aria-label="label"
  :style="{ '--end-stretch': 1 + pull * 0.4 }"
  :class="pull > 0 ? 'border-accent/50 bg-accent/15 text-accent' : 'border-accent/40 bg-chip text-white'"
  class="fixed bottom-20 left-1/2 z-40 grid size-12 -translate-x-1/2 cursor-pointer place-items-center rounded-full border shadow-lg outline-offset-4 hover:border-accent hover:text-accent motion-safe:origin-bottom motion-safe:scale-y-[var(--end-stretch)] motion-safe:transition-[scale,color,background-color,border-color] motion-safe:duration-200 motion-safe:ease-out min-[360px]:bottom-6"
  @click="advance"
 >
  <Icon name="arrow-left" class="-rotate-90" :size="20"/>
  <svg v-if="pull > 0" data-pull-progress aria-hidden="true" viewBox="0 0 48 48" class="pointer-events-none absolute inset-0 size-full -rotate-90">
   <circle cx="24" cy="24" r="23" pathLength="100" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" :stroke-dasharray="`${pull * 100} 100`"/>
  </svg>
 </button>
 </Transition>
</template>

<style scoped>
.end-arrow-leave-active {
 pointer-events: none;
}

@media (prefers-reduced-motion: no-preference) {
 .end-arrow-leave-active {
  transition: scale 260ms ease-out, opacity 260ms ease-out;
 }

 .end-arrow-leave-to {
  scale: 0.55;
  opacity: 0;
 }
}
</style>
