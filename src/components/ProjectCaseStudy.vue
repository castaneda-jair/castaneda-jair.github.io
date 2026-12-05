<script setup lang="ts">
import { ref } from 'vue';
import type { Project } from '../lib/content';
import { useLocale } from '../composables/useLocale';
import ProjectArchitecture from './ProjectArchitecture.vue';
import ProjectFigure from './ProjectFigure.vue';
import ProjectVideoPlayer from './ProjectVideoPlayer.vue';

defineProps<{
 project: Project;
 study: NonNullable<Project['caseStudy']>;
 leadImage?: Project['gallery'][number];
}>();
const { locale, t } = useLocale();
const activeVideo = ref('');
</script>

<template>
 <div class="@container mt-6 max-w-[58rem]">
  <p class="max-w-[40em] text-base leading-relaxed text-gray-200">{{ study.summary?.[locale] ?? project.description[locale] }}</p>

  <ProjectArchitecture v-if="leadImage && project.content[locale].length" :paragraphs="project.content[locale]"/>

  <ProjectVideoPlayer
   v-if="project.videos[0]"
   :video="project.videos[0]"
   :active="activeVideo === project.videos[0].src"
   eager-poster
   class="mt-6 max-w-[44rem]"
   @play="activeVideo = project.videos[0].src"
  />

  <ProjectFigure v-else-if="leadImage" :image="leadImage" :fallback-alt="project.title" zoomable class="mt-6"/>

  <section v-if="study.apiExample" class="mt-12" aria-labelledby="project-api-example">
   <h2 id="project-api-example" class="font-display text-xl font-bold tracking-tight">{{ study.apiExample.title[locale] }}</h2>
   <p class="mt-3 max-w-[65ch] text-sm leading-relaxed text-gray-300">{{ study.apiExample.detail[locale] }}</p>
   <div class="mt-5 overflow-hidden rounded-sm border border-rule bg-chip/60">
    <p class="break-all border-b border-rule px-4 py-3 font-mono text-xs text-accent">{{ study.apiExample.request }}</p>
    <pre class="overflow-x-auto px-4 py-4 text-xs leading-relaxed text-gray-200" tabindex="0" aria-labelledby="project-api-example"><code>{{ JSON.stringify(study.apiExample.response, null, 2) }}</code></pre>
   </div>
   <a :href="study.apiExample.collectionUrl" target="_blank" rel="noopener noreferrer" class="mt-4 inline-block text-sm text-accent underline underline-offset-4 hover:text-white focus-visible:text-white">{{ t('projects.postman') }} <span aria-hidden="true">↗</span></a>
  </section>

  <section v-if="study.workflow?.length" class="mt-14" aria-labelledby="project-workflow">
   <h2 id="project-workflow" class="font-display text-xl font-bold tracking-tight">{{ t('projects.workflow') }}</h2>
   <ol class="mt-5 grid gap-3 @xl:grid-cols-2 @3xl:grid-cols-4">
    <li v-for="(step, index) in study.workflow" :key="step.title.en" class="grid grid-cols-[auto_1fr] items-start gap-x-3 border-l border-rule bg-chip/60 p-4 @3xl:block @3xl:border-t @3xl:border-l-0">
     <span aria-hidden="true" class="font-mono text-xs leading-5 text-accent">{{ String(index + 1).padStart(2, '0') }}</span>
     <div class="@3xl:mt-2">
      <h3 class="font-display text-sm font-bold">{{ step.title[locale] }}</h3>
      <p class="mt-1 text-sm leading-relaxed text-gray-300">{{ step.detail[locale] }}</p>
     </div>
    </li>
   </ol>
  </section>

  <section v-if="study.decisions?.length" class="mt-14" aria-labelledby="project-decisions">
   <h2 id="project-decisions" class="font-display text-xl font-bold tracking-tight">{{ t('projects.decisions') }}</h2>
   <div class="mt-5 grid gap-5 @xl:grid-cols-2">
    <div v-for="decision in study.decisions" :key="decision.title.en" class="border-t border-rule pt-3">
     <h3 class="font-display text-sm font-bold">{{ decision.title[locale] }}</h3>
     <p class="mt-2 max-w-[38em] text-sm leading-relaxed text-gray-300">{{ decision.detail[locale] }}</p>
    </div>
   </div>
  </section>

  <section v-for="video in project.videos.slice(1)" :key="video.src" class="mt-14" :aria-label="video.title[locale]">
   <h2 class="font-display text-xl font-bold tracking-tight">{{ video.title[locale] }}</h2>
   <ProjectVideoPlayer :video="video" :active="activeVideo === video.src" class="mt-5" @play="activeVideo = video.src"/>
  </section>

  <ProjectArchitecture
   v-if="!leadImage || project.videos.length || project.features[locale].length"
   :paragraphs="leadImage ? undefined : project.content[locale]"
   :videos="project.videos"
   :features="project.features[locale]"
   collapsible
  />
 </div>
</template>
