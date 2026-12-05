<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import Icon from './Icon.vue';

defineProps<{ label: string }>();
const emit = defineEmits<{ advance: [] }>();
const atEnd = ref(false);
const showArrow = ref(false);
const pull = ref(0);
const threshold = 180;
let idleTimer: ReturnType<typeof setTimeout> | undefined;
let listeners: AbortController | undefined;
let resizeObserver: ResizeObserver | undefined;
let lastTouch: Touch | undefined;
let advanced = false;

function resetPull() {
 clearTimeout(idleTimer);
 pull.value = 0;
}

function updateEnd() {
 const page = document.scrollingElement;
 if (!page) return;
 const scrollable = page.scrollHeight - page.clientHeight;
 atEnd.value = scrollable > 2 && scrollable - page.scrollTop <= 2;
 if (!atEnd.value) {
  showArrow.value = false;
  resetPull();
 }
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
  showArrow.value = false;
  resetPull();
  return;
 }
 if (!delta || !atEnd.value || advanced || document.querySelector('dialog[open]') || canScrollWithin(target)) return;

 showArrow.value = true;
 pull.value = Math.min(threshold, pull.value + Math.min(delta, 72));
 clearTimeout(idleTimer);
 if (pull.value >= threshold) {
  if (!touch) advance();
 } else {
  idleTimer = setTimeout(resetPull, 500);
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
 if (!event.touches.length && pull.value >= threshold) advance();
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
 <button
  v-if="atEnd && showArrow"
  type="button"
  :aria-label="label"
  :style="{ '--end-stretch': 1 + pull / 420 }"
  class="fixed bottom-20 left-1/2 z-40 grid size-12 -translate-x-1/2 cursor-pointer place-items-center rounded-full border border-accent/40 bg-chip text-white shadow-lg outline-offset-4 hover:border-accent hover:text-accent motion-safe:origin-bottom motion-safe:scale-y-[var(--end-stretch)] motion-safe:transition-[scale] motion-safe:duration-200 motion-safe:ease-out min-[360px]:bottom-6"
  @click="advance"
 >
  <Icon name="arrow-left" class="-rotate-90" :size="20"/>
 </button>
</template>
