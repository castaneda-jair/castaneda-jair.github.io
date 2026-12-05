<script setup lang="ts">
import { useId } from 'vue';
import type { Project } from '../lib/content';
import { useLocale } from '../composables/useLocale';
import ProjectVideoPlayer from './ProjectVideoPlayer.vue';

defineProps<{ video: Project['videos'][number]; active: boolean; detailed?: boolean }>();
const emit = defineEmits<{ play: [] }>();
const { locale } = useLocale();
const titleId = useId();
</script>

<template>
 <section :aria-labelledby="titleId" :data-video-story="detailed ? '' : undefined">
  <h2
   :id="titleId"
   class="font-display text-xl font-bold"
   :class="detailed ? 'leading-tight tracking-[-0.04em] uppercase' : 'tracking-tight'"
  >
   {{ video.title[locale] }}
  </h2>
  <div v-if="detailed" class="mt-5 flex max-w-[46em] flex-col gap-4 text-[13px] leading-[1.8] font-medium">
   <p v-for="paragraph in video.details[locale]" :key="paragraph">{{ paragraph }}</p>
  </div>
  <ProjectVideoPlayer :video="video" :active="active" :class="detailed ? 'mt-6' : 'mt-5'" @play="emit('play')"/>
 </section>
</template>
