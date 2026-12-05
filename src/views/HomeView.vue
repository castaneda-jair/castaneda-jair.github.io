<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useLocale } from '../composables/useLocale';
import { useHomeSectionNavigation } from '../composables/useHomeSectionNavigation';
import { useReveal } from '../composables/useReveal';
import Typewriter from '../components/Typewriter.vue';
import DecemberSnow from '../components/DecemberSnow.vue';
import ProjectsSection from '../components/ProjectsSection.vue';
import ExperienceSection from '../components/ExperienceSection.vue';
import AboutSection from '../components/AboutSection.vue';
const { t } = useLocale();
const router = useRouter();
const main = ref<HTMLElement>();
const previewId = router.options.history.state.projectPreview;
const restoredPreviewId = typeof previewId === 'string' ? previewId : undefined;
useReveal();
useHomeSectionNavigation(main, { fromProject: Boolean(restoredPreviewId) });
</script>
<template>
<main ref="main" class="ml-[65px]">
 <section id="top" :aria-label="t('nav.top')" class="relative min-h-dvh px-4">
  <div class="mx-auto max-w-2xl pt-[20vh] lg:grid lg:grid-cols-2 lg:gap-8">
   <div>
    <h1 class="text-4xl font-medium"><Typewriter :text="t('hero.greeting')"/></h1>
    <p class="mt-2 text-lg leading-relaxed text-gray-300">{{ t('hero.role') }}</p>
   </div>
   <DecemberSnow class="mt-5 h-24 w-full max-w-xs lg:mt-0 lg:h-36 lg:-translate-y-1/4"/>
  </div>
  <p aria-hidden="true" class="absolute right-8 bottom-8 hidden animate-nudge font-mono text-[11px] text-dim uppercase lg:block">{{ t('hero.scroll') }} ↓</p>
 </section>
 <ProjectsSection :initial-preview-id="restoredPreviewId"/>
 <ExperienceSection tabindex="-1"/><AboutSection/>
</main>
</template>
