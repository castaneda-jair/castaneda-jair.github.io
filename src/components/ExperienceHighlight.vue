<script setup lang="ts">
import type { Experience } from '../lib/content';
import { useLocale } from '../composables/useLocale';
import TechBadgeList from './TechBadgeList.vue';

defineProps<{
 highlight: Experience['highlights'][number];
 position: number;
 accordionName?: string;
}>();
const { locale, t } = useLocale();
</script>

<template>
 <component :is="accordionName ? 'details' : 'div'" :name="accordionName" :class="{ 'group/h border-t border-line last:border-b': accordionName }">
  <summary v-if="accordionName" class="flex cursor-pointer list-none items-baseline gap-3 py-1.5 text-xs transition-colors hover:text-white [&::-webkit-details-marker]:hidden">
   <span class="font-mono text-[10px] text-dim">{{ String(position).padStart(2, '0') }}</span>
   <span class="shrink-0 font-bold">{{ highlight.title[locale] }}</span>
   <span class="hidden min-w-0 flex-1 truncate text-gray-400 sm:inline group-open/h:invisible">{{ highlight.short[locale] }}</span>
   <span aria-hidden="true" class="ml-auto shrink-0 font-mono text-dim transition-transform duration-300 group-open/h:rotate-45">+</span>
  </summary>
  <h4 v-else class="text-xs font-bold">{{ highlight.title[locale] }}</h4>

  <div :class="accordionName ? 'animate-panel-in pb-3 pl-[calc(1.5em+0.75rem)]' : 'mt-1'">
   <p class="text-xs leading-[1.7] text-gray-300">{{ highlight.detail[locale] }}</p>
   <a v-if="highlight.link" :href="highlight.link" target="_blank" rel="noopener noreferrer" class="mt-1 inline-block text-xs text-accent underline-offset-4 hover:underline focus-visible:underline">{{ t('experience.visitWebsite') }} <span aria-hidden="true">↗</span></a>
   <TechBadgeList v-if="accordionName" :ids="highlight.stack" compact class="mt-1.5"/>
  </div>
 </component>
</template>
