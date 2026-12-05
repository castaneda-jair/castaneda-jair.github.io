<script setup lang="ts">
import TechBadge from './TechBadge.vue';
import { formatExperienceDate, type Experience } from '../lib/content';
import { useLocale } from '../composables/useLocale';

defineProps<{ role: Experience; current: boolean }>();
const { locale, t } = useLocale();
</script>

<template>
<li class="relative" :class="{ 'before:absolute before:top-[0.45em] before:-left-[calc(1rem+3px)] before:size-[5px] before:rounded-full before:bg-dim': !current }">
 <span v-if="current" aria-hidden="true" class="absolute top-[0.3em] -left-[calc(1rem+5px)] grid size-[9px] place-items-center"><span class="absolute inset-0 animate-ping rounded-full bg-accent/30 motion-reduce:hidden"></span><span class="relative size-[7px] rounded-full bg-accent shadow-[0_0_6px_1px_rgb(203_164_255/0.25)]"></span></span>
 <details :name="`roles-${role.company}`" :open="current" class="group/role">
  <summary class="flex w-fit cursor-pointer list-none flex-wrap items-baseline gap-x-3 transition-colors hover:text-white [&::-webkit-details-marker]:hidden">
   <span class="text-xs font-bold underline-offset-4 group-hover/role:underline" :class="{ 'text-accent': current }">{{ role.role }}</span>
   <span class="font-mono text-[11px] text-dim">
    <time :datetime="role.start">{{ formatExperienceDate(role.start) }}</time> —
    <time v-if="role.end" :datetime="role.end">{{ formatExperienceDate(role.end) }}</time>
    <template v-else>{{ t('experience.present') }}</template>
   </span>
   <span aria-hidden="true" class="font-mono text-[11px] text-dim transition-transform duration-300 group-open/role:rotate-45">+</span>
  </summary>
  <div class="animate-panel-in">
   <ul class="mt-2 flex flex-wrap gap-[5px]"><li v-for="id in role.stack" :key="id"><TechBadge :id="id" compact/></li></ul>
   <div class="mt-2 flex max-w-[44em] flex-col">
    <details v-for="(h, i) in role.highlights" :key="i" :name="`highlights-${role.id}`" class="group/h border-t border-line last:border-b">
     <summary class="flex cursor-pointer list-none items-baseline gap-3 py-1.5 text-xs transition-colors hover:text-white [&::-webkit-details-marker]:hidden"><span class="font-mono text-[10px] text-dim">{{ String(i + 1).padStart(2, '0') }}</span><span class="shrink-0 font-bold">{{ h.title[locale] }}</span><span class="hidden min-w-0 flex-1 truncate text-gray-400 sm:inline group-open/h:invisible">{{ h.short[locale] }}</span><span aria-hidden="true" class="ml-auto shrink-0 font-mono text-dim transition-transform duration-300 group-open/h:rotate-45">+</span></summary>
     <div class="animate-panel-in pb-3 pl-[calc(1.5em+0.75rem)]"><p class="text-xs leading-[1.7] text-gray-300">{{ h.detail[locale] }}</p><ul class="mt-1.5 flex flex-wrap gap-[5px]"><li v-for="id in h.stack" :key="id"><TechBadge :id="id" compact/></li></ul></div>
    </details>
   </div>
  </div>
 </details>
</li>
</template>
