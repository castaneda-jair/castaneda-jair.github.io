<script setup lang="ts">
import { useId } from 'vue';
import type { Project } from '../lib/content';
import { useLocale } from '../composables/useLocale';

defineProps<{
 paragraphs?: readonly string[];
 videos?: Project['videos'];
 features?: readonly string[];
 collapsible?: boolean;
}>();
const { locale, t } = useLocale();
const headingId = useId();
</script>

<template>
 <component
  :is="collapsible ? 'details' : 'section'"
  :aria-labelledby="collapsible ? undefined : headingId"
  :class="collapsible ? 'group mt-14 rounded-sm border border-rule' : 'mt-8'"
 >
  <summary v-if="collapsible" class="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 font-display text-sm font-bold hover:text-accent focus-visible:text-accent [&::-webkit-details-marker]:hidden">
   {{ t('projects.architecture') }}
   <span aria-hidden="true" class="font-mono text-base leading-none text-accent transition-transform group-open:rotate-45 motion-reduce:transition-none">+</span>
  </summary>
  <h2 v-else :id="headingId" class="font-display text-xl font-bold tracking-tight">{{ t('projects.architecture') }}</h2>

  <div class="space-y-7 text-sm leading-relaxed text-gray-300" :class="collapsible ? 'border-t border-rule px-4 py-5' : 'mt-3'">
   <div v-if="paragraphs?.length" class="max-w-[65ch] space-y-3">
    <p v-for="paragraph in paragraphs" :key="paragraph">{{ paragraph }}</p>
   </div>
   <section v-for="video in videos" :key="video.src">
    <h3 class="font-display font-bold text-white">{{ video.title[locale] }}</h3>
    <p v-for="paragraph in video.details[locale]" :key="paragraph" class="mt-3 max-w-[65ch]">{{ paragraph }}</p>
   </section>
   <section v-if="features?.length">
    <h3 class="font-display font-bold text-white">{{ t('projects.features') }}</h3>
    <ul class="mt-3 list-disc space-y-1 pl-5"><li v-for="feature in features" :key="feature">{{ feature }}</li></ul>
   </section>
  </div>
 </component>
</template>
