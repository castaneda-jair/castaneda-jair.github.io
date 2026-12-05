<script setup lang="ts">
import ExperienceHighlight from './ExperienceHighlight.vue';
import TechBadgeList from './TechBadgeList.vue';
import { formatExperienceDate, type Experience } from '../lib/content';
import { useLocale } from '../composables/useLocale';

defineProps<{ role: Experience; current: boolean; multipleRoles: boolean; highlightExpanded: boolean }>();
const { locale, t } = useLocale();
</script>

<template>
<li class="relative" :class="{
 'before:absolute before:top-[0.45em] before:-left-[calc(1rem+3px)] before:size-[5px] before:rounded-full before:bg-dim': !current,
 'has-[>details[open]]:before:bg-accent': highlightExpanded,
}">
 <span v-if="current" aria-hidden="true" class="absolute top-[0.3em] -left-[calc(1rem+5px)] grid size-[9px] place-items-center"><span class="absolute inset-0 animate-ping rounded-full bg-accent/30 motion-reduce:hidden"></span><span class="relative size-[7px] rounded-full bg-accent shadow-[0_0_6px_1px_rgb(203_164_255/0.25)]"></span></span>
 <details :name="multipleRoles ? `roles-${role.company}` : undefined" :open="current" class="group/role">
  <summary class="flex w-fit cursor-pointer list-none flex-wrap items-baseline gap-x-3 transition-colors hover:text-white [&::-webkit-details-marker]:hidden">
   <span class="text-xs font-bold underline-offset-4 group-hover/role:underline" :class="{ 'text-accent': current, 'group-open/role:text-accent': highlightExpanded }">{{ role.role }}</span>
   <span class="font-mono text-[11px] text-dim">
    <time :datetime="role.start">{{ formatExperienceDate(role.start) }}</time> —
    <time v-if="role.end" :datetime="role.end">{{ formatExperienceDate(role.end) }}</time>
    <template v-else>{{ t('experience.present') }}</template>
   </span>
   <span aria-hidden="true" class="font-mono text-[11px] text-dim transition-transform duration-300 group-open/role:rotate-45">+</span>
  </summary>
  <div class="animate-panel-in">
   <TechBadgeList :ids="role.stack" compact class="mt-2"/>
   <div v-if="role.highlights.length" :class="multipleRoles ? 'mt-2 flex max-w-[44em] flex-col' : 'mt-3 max-w-[65ch] space-y-3'">
    <ExperienceHighlight
     v-for="(highlight, i) in role.highlights"
     :key="i"
     :highlight="highlight"
     :position="i + 1"
     :accordion-name="multipleRoles ? `highlights-${role.id}` : undefined"
    />
   </div>
  </div>
 </details>
</li>
</template>
