<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';
import { useLocale } from '../composables/useLocale';
import type { Project } from '../lib/content';
import Icon from './Icon.vue';

const props = defineProps<{ title: string; images: Project['gallery'] }>();
const { locale, t } = useLocale();
const dialog = ref<HTMLDialogElement>();
const activeIndex = ref(-1);
const activeImage = computed(() => props.images[activeIndex.value]);
let opener: HTMLButtonElement | null = null;
let touchStart: { id: number; x: number; y: number } | null = null;
let openingAnimation: Animation | undefined;

function imageLabel(image: Project['gallery'][number], index: number) {
 return image.caption?.[locale.value] ?? `${props.title} — ${index + 1}`;
}

async function open(index: number, event: MouseEvent) {
 const viewer = dialog.value;
 if (!viewer) return;

 opener = event.currentTarget as HTMLButtonElement;
 const thumbnail = opener.getBoundingClientRect();
 activeIndex.value = index;
 viewer.showModal();
 await nextTick();

 if (!viewer.open || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
 const target = viewer.getBoundingClientRect();
 const x = thumbnail.left + thumbnail.width / 2 - target.left - target.width / 2;
 const y = thumbnail.top + thumbnail.height / 2 - target.top - target.height / 2;
 const scale = Math.min(thumbnail.width / target.width, thumbnail.height / target.height);
 openingAnimation = viewer.animate(
  [{ transform: `translate(${x}px, ${y}px) scale(${scale})` }, { transform: 'none' }],
  { duration: 280, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' },
 );
}

function move(offset: number) {
 activeIndex.value = (activeIndex.value + offset + props.images.length) % props.images.length;
}

function startSwipe(event: PointerEvent) {
 if (event.pointerType !== 'touch') return;
 touchStart = event.isPrimary ? { id: event.pointerId, x: event.clientX, y: event.clientY } : null;
}

function finishSwipe(event: PointerEvent) {
 if (touchStart?.id !== event.pointerId) return;
 const horizontal = event.clientX - touchStart.x;
 const vertical = event.clientY - touchStart.y;
 touchStart = null;
 if (Math.abs(horizontal) >= 48 && Math.abs(horizontal) > Math.abs(vertical) * 1.3) {
  move(horizontal < 0 ? 1 : -1);
 }
}

function cancelSwipe(event: PointerEvent) {
 if (touchStart?.id === event.pointerId) touchStart = null;
}

function restoreFocus() {
 openingAnimation?.cancel();
 openingAnimation = undefined;
 activeIndex.value = -1;
 touchStart = null;
 opener?.focus({ preventScroll: true });
 opener = null;
}

const control = 'grid size-11 shrink-0 cursor-pointer place-items-center rounded-md border border-rule bg-chip transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';
</script>

<template>
 <section class="mt-12 max-w-[58rem]" aria-labelledby="project-screenshots">
  <h2 id="project-screenshots" class="font-display text-xl font-bold tracking-tight">{{ t('projects.screenshots') }}</h2>
  <ul class="mt-4 grid auto-rows-[clamp(5rem,16vw,14rem)] grid-cols-5 gap-1.5 rounded-md border border-rule bg-chip/60 p-1.5 sm:gap-2 sm:p-2">
   <li v-for="(image, i) in images" :key="image.src" class="min-w-0" :class="i % 4 === 0 || i % 4 === 3 ? 'col-span-3' : 'col-span-2'">
    <button type="button" aria-haspopup="dialog" :title="imageLabel(image, i)" class="group relative block size-full cursor-zoom-in overflow-hidden rounded-xs border border-line bg-ink hover:border-accent focus-visible:border-accent" @click="open(i, $event)">
     <img :src="image.src" :alt="imageLabel(image, i)" loading="lazy" decoding="async" class="size-full object-contain"/>
     <span aria-hidden="true" class="absolute right-1 bottom-1 grid size-6 place-items-center rounded-xs bg-ink/80 text-white group-hover:text-accent group-focus-visible:text-accent"><Icon name="maximize" :size="14"/></span>
    </button>
   </li>
  </ul>

  <Teleport to="body">
   <dialog
    ref="dialog"
    :aria-label="t('carousel.label', { title })"
    class="gallery-lightbox fixed inset-0 m-auto max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] overflow-y-auto overscroll-contain rounded-lg border border-rule bg-ink p-2 text-white backdrop:bg-black/80 sm:p-4 lg:inset-auto lg:top-[5dvh] lg:right-[5vw] lg:m-0 lg:max-h-[76dvh] lg:w-[52vw]"
    @click.self="dialog?.close()"
    @close="restoreFocus"
    @keydown.left.prevent.stop="move(-1)"
    @keydown.right.prevent.stop="move(1)"
   >
    <div class="mb-2 flex items-center justify-between gap-2 sm:mb-3">
     <p class="ml-1 text-sm font-medium text-gray-200">{{ t('carousel.label', { title }) }}</p>
     <button type="button" :class="control" :aria-label="t('carousel.close')" autofocus @click="dialog?.close()"><Icon name="close"/></button>
    </div>
    <figure v-if="activeImage">
     <img
      :src="activeImage.src"
      :alt="imageLabel(activeImage, activeIndex)"
      draggable="false"
      class="h-[min(63dvh,34rem)] w-full touch-pan-y touch-pinch-zoom rounded-sm bg-[#0b0b0b] object-contain select-none lg:h-[min(54dvh,35rem)]"
      @pointerdown="startSwipe"
      @pointerup="finishSwipe"
      @pointercancel="cancelSwipe"
     />
     <figcaption class="mt-3 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 sm:gap-4">
      <button type="button" :class="control" :aria-label="t('carousel.prev')" @click="move(-1)"><Icon name="chevron-left"/></button>
      <div class="text-center" aria-live="polite" aria-atomic="true">
       <p class="font-mono text-xs text-accent">{{ activeIndex + 1 }} / {{ images.length }}</p>
       <p v-if="activeImage.caption" class="mt-1 text-sm text-gray-200">{{ activeImage.caption[locale] }}</p>
      </div>
      <button type="button" :class="control" :aria-label="t('carousel.next')" @click="move(1)"><Icon name="chevron-right"/></button>
     </figcaption>
    </figure>
   </dialog>
  </Teleport>
 </section>
</template>

<style scoped>
:global(html:has(.gallery-lightbox[open])) {
 overflow: hidden;
}
</style>
