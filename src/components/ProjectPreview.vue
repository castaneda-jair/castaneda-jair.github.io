<script setup lang="ts">
import type { Project } from '../lib/content';
import { projectPath } from '../lib/paths';
import { useLocale } from '../composables/useLocale';
import Carousel from './Carousel.vue';
import ProjectLinks from './ProjectLinks.vue';
import TechBadgeList from './TechBadgeList.vue';

defineProps<{ project: Project }>();
const { locale, t, localize } = useLocale();
</script>

<template>
 <article class="flex flex-col gap-3">
  <h3 class="text-base font-bold">{{ project.title }}</h3>
  <Carousel :project="project" :href="localize(projectPath(project.id))" class="max-w-[460px]"/>
  <ProjectLinks :project="project"/>
  <TechBadgeList :ids="project.stack" :aria-label="t('projects.stack')" class="items-center lg:max-w-[500px]"/>
  <p class="max-w-[80%] text-sm font-medium whitespace-pre-line">{{ project.description[locale] }}</p>
  <RouterLink :to="localize(projectPath(project.id))" class="mt-2 self-start font-mono text-[11px] uppercase underline-offset-4 transition-colors hover:text-hot-text hover:underline">{{ t('projects.viewFull') }} →</RouterLink>
 </article>
</template>
