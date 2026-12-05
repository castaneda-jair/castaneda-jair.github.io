<script setup lang="ts">
import type { Project } from '../lib/content';
import { homeSectionPath, projectPath } from '../lib/paths';
import { projectPreviewLocation } from '../composables/navigation';
import { useLocale } from '../composables/useLocale';

defineProps<{ projectId: string; next?: Pick<Project, 'id' | 'title'> }>();
const { t, localize } = useLocale();
const chip = 'inline-flex min-h-[35px] items-center gap-2 rounded-[4px] bg-rule px-2.5 py-2 font-mono text-xs uppercase transition-colors duration-200 hover:bg-hot hover:text-ink active:bg-hot-pressed active:text-white';
</script>

<template>
 <nav class="flex flex-wrap items-center gap-[5px]" :aria-label="t('projects.title')">
  <RouterLink :to="projectPreviewLocation(localize(homeSectionPath('projects')), projectId)" :class="chip">← {{ t('projects.backToIndex') }}</RouterLink>
  <RouterLink v-if="next" :to="localize(projectPath(next.id))" :class="chip">{{ t('projects.next') }}: {{ next.title }} →</RouterLink>
 </nav>
</template>
