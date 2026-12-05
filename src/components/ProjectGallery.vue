<script setup lang="ts">
import type { Project } from '../lib/content';
import { useLocale } from '../composables/useLocale';
import ProjectBentoGallery from './ProjectBentoGallery.vue';
import ProjectFigure from './ProjectFigure.vue';

defineProps<{
 title: string;
 images: Project['gallery'];
 layout?: Project['galleryLayout'];
 eagerFirst?: boolean;
}>();
const { t } = useLocale();
</script>

<template>
 <ProjectBentoGallery v-if="images.length && layout === 'bento'" :title="title" :images="images"/>
 <section v-else-if="images.length" class="mt-[100px] flex flex-col gap-2.5" :aria-label="t('projects.media')">
  <ProjectFigure
   v-for="(image, index) in images"
   :key="image.src"
   :image="image"
   :fallback-alt="`${title} — ${index + 1}`"
   :loading="index === 0 && eagerFirst ? 'eager' : 'lazy'"
   data-reveal="up"
  />
 </section>
</template>
