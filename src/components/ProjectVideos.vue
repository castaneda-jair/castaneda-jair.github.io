<script setup lang="ts">
import { ref } from 'vue';
import type { Project } from '../lib/content';
import ProjectVideoStory from './ProjectVideoStory.vue';

defineProps<{ videos: Project['videos'] }>();
const activeSrc = ref('');
</script>

<template>
  <div class="flex flex-col gap-16">
    <ProjectVideoStory
      v-for="video in videos"
      :key="video.src"
      :video="video"
      :active="activeSrc === video.src"
      detailed
      @play="activeSrc = video.src"
    />
  </div>
</template>
