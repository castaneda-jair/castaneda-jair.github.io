<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { projects } from '../lib/content';
import { useLocale } from '../composables/useLocale';
import { projectPreviewLocation } from '../composables/navigation';
const props = defineProps<{ activeId?: string; onProjectPage?: boolean; initialScrollTop?: number }>();
const emit = defineEmits<{ preview: [id: string]; scrollHint: [visible: boolean]; saveScroll: [top: number] }>();
const { localize, t } = useLocale();
const rail = ref<HTMLElement>();
const cards = ref<HTMLOListElement>();
let resizeObserver: ResizeObserver | undefined;
let canScrollDown = false;
const desktopQuery = '(min-width: 956px)';

function preview(id: string) { if (matchMedia(desktopQuery).matches) emit('preview', id); }

function isOpenProject(id: string) {
 return props.onProjectPage && id === props.activeId;
}

function cardTarget(id: string) {
 return isOpenProject(id)
  ? projectPreviewLocation(localize('/projects'), id)
  : localize(`/projects/${id}/`);
}

function updateScrollHint() {
 if (props.onProjectPage || !rail.value) return;
 const { clientHeight, scrollHeight, scrollTop } = rail.value;
 const hasMore = scrollHeight - clientHeight - scrollTop > 2;
 if (hasMore === canScrollDown) return;
 canScrollDown = hasMore;
 emit('scrollHint', hasMore);
}

onMounted(() => {
 if (props.onProjectPage || !rail.value || !cards.value) return;
 if (props.initialScrollTop !== undefined && matchMedia(desktopQuery).matches) {
  rail.value.scrollTo({ top: props.initialScrollTop, behavior: 'instant' });
 }
 resizeObserver = new ResizeObserver(updateScrollHint);
 resizeObserver.observe(rail.value);
 resizeObserver.observe(cards.value);
});
onBeforeUnmount(() => {
 if (!props.onProjectPage && rail.value && matchMedia(desktopQuery).matches) emit('saveScroll', rail.value.scrollTop);
 resizeObserver?.disconnect();
});
</script>
<template>
<div ref="rail" data-project-list class="lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:[scrollbar-width:none]" @scroll.passive="updateScrollHint">
 <ol ref="cards" class="flex flex-col items-end gap-9 pr-6 pb-24 lg:pt-[207px] lg:pr-3">
  <li v-for="(project, i) in projects" :key="project.id" class="flex w-full justify-end">
   <RouterLink :to="cardTarget(project.id)" :data-project-card="project.id" :data-active="project.id === activeId ? '' : undefined" :aria-label="isOpenProject(project.id) ? t('projects.backToPreview', { title: project.title }) : undefined" class="group/card relative flex w-full max-w-[19rem] gap-3" @pointerenter="preview(project.id)" @focus="preview(project.id)">
    <span class="pt-2 font-mono text-xs text-gray-500 transition-colors duration-200 group-hover/card:text-white group-focus-visible/card:text-white group-data-active/card:text-white">#{{ String(i + 1).padStart(2, '0') }}</span>
    <span class="flex min-w-0 flex-1 flex-col gap-1">
     <span class="relative block overflow-hidden">
      <img :src="project.cover" alt="" width="640" height="360" sizes="17rem" loading="lazy" :class="project.coverFit === 'contain' ? 'bg-white object-contain' : 'object-cover object-left-top'" class="h-[120px] w-full opacity-85 transition duration-500 ease-out-soft group-hover/card:scale-[1.03] group-hover/card:opacity-100 group-hover/card:brightness-110 group-focus-visible/card:opacity-100 group-focus-visible/card:brightness-110 group-data-active/card:opacity-100"/>
      <span aria-hidden="true" class="absolute top-1/2 left-4 grid size-7 -translate-y-1/2 scale-50 place-items-center rounded-full bg-white/90 text-sm text-ink opacity-0 transition duration-300 ease-out-soft group-hover/card:scale-100 group-hover/card:opacity-100 group-focus-visible/card:scale-100 group-focus-visible/card:opacity-100">{{ isOpenProject(project.id) ? '←' : '→' }}</span>
     </span>
     <span class="text-end text-sm leading-tight font-medium text-gray-300 transition-colors duration-200 group-hover/card:text-white group-focus-visible/card:text-white group-data-active/card:text-white">{{ project.title }}</span>
    </span>
   </RouterLink>
  </li>
 </ol>
</div>
</template>
