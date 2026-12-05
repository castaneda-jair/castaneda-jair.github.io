<script setup lang="ts">
import type { Project } from '../lib/content';
import { useLocale } from '../composables/useLocale';
import MediaFrame from './MediaFrame.vue';

defineProps<{
 image: Project['gallery'][number];
 fallbackAlt: string;
 loading?: 'eager' | 'lazy';
 zoomable?: boolean;
}>();
const { locale } = useLocale();
</script>

<template>
 <figure>
  <MediaFrame>
   <component :is="zoomable ? 'a' : 'div'" :href="zoomable ? image.src : undefined" :target="zoomable ? '_blank' : undefined" :rel="zoomable ? 'noopener noreferrer' : undefined" class="block">
    <img :src="image.src" :alt="image.caption?.[locale] ?? fallbackAlt" :loading="loading" class="h-auto w-full"/>
   </component>
  </MediaFrame>
  <figcaption v-if="image.caption" :class="zoomable ? 'mt-3 text-sm leading-relaxed text-gray-300' : 'mt-2 font-mono text-[11px] text-dim'">{{ image.caption[locale] }}</figcaption>
 </figure>
</template>
