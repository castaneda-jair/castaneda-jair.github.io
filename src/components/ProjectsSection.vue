<script setup lang="ts">
import { ref } from 'vue';
import { useLocale } from '../composables/useLocale';
import { projectListScrollTop } from '../composables/navigation';
import { projects } from '../lib/content';
import ProjectList from './ProjectList.vue';
import ProjectPreview from './ProjectPreview.vue';

const props = defineProps<{ initialPreviewId?: string }>();
const { t } = useLocale();
const restoredPreview = projects.find(project => project.id === props.initialPreviewId);
const selected = ref(restoredPreview?.id ?? projects[0]!.id);
const animatePreview = ref(!restoredPreview);
const projectReveal = restoredPreview ? undefined : 'up';
const projectsContinue = ref(false);

function selectPreview(id: string) {
 if (selected.value === id) return;
 selected.value = id;
 animatePreview.value = true;
}

</script>

<template>
 <section id="projects" aria-labelledby="projects-title" class="relative min-h-dvh lg:grid lg:grid-cols-[var(--spacing-rail)_minmax(0,1fr)]">
  <div :data-reveal="projectReveal">
   <h2 id="projects-title" class="px-12 pt-30 text-2xl font-bold tracking-wider uppercase lg:sr-only">{{ t('projects.title') }}</h2>
   <ProjectList
    :active-id="selected"
    :initial-scroll-top="restoredPreview ? projectListScrollTop : undefined"
    class="mt-[70px] lg:mt-0"
    @preview="selectPreview"
    @scroll-hint="projectsContinue = $event"
    @save-scroll="projectListScrollTop = $event"
   />
  </div>
  <div class="relative hidden max-w-[664px] lg:block"><div aria-hidden="true" class="absolute top-[3%] h-[95%] w-px bg-line"></div><header class="ml-4 pt-6" aria-hidden="true"><p class="text-2xl font-bold tracking-wider uppercase">{{ t('projects.title') }}</p><p class="text-xs">{{ t('projects.count', { n: projects.length }) }}</p></header>
   <div class="mx-3 mt-24" :data-reveal="projectReveal">
    <div v-for="project in projects" :key="project.id" :data-project-panel="project.id" :hidden="project.id !== selected" :class="{ 'animate-panel-in': animatePreview && project.id === selected }">
     <ProjectPreview :project="project"/>
    </div>
   </div>
  </div>
  <div aria-hidden="true" class="pointer-events-none absolute inset-y-0 right-[5%] left-[12%] z-10 hidden lg:block">
   <div v-show="projectsContinue" data-projects-fade class="sticky top-[calc(100dvh-6rem)] h-24 bg-linear-to-b from-transparent to-ink"></div>
  </div>
 </section>
</template>
