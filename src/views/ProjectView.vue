<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { projects } from '../lib/content';
import { useLocale } from '../composables/useLocale';
import { useReveal } from '../composables/useReveal';
import { projectPreviewLocation } from '../composables/navigation';
import ProjectList from '../components/ProjectList.vue';
import ProjectLinks from '../components/ProjectLinks.vue';
import TechBadgeList from '../components/TechBadgeList.vue';
import ProjectFigure from '../components/ProjectFigure.vue';
import ProjectVideos from '../components/ProjectVideos.vue';
import ProjectCaseStudy from '../components/ProjectCaseStudy.vue';
import ProjectBentoGallery from '../components/ProjectBentoGallery.vue';
import ProjectNavigation from '../components/ProjectNavigation.vue';
import PageEndNavigation from '../components/PageEndNavigation.vue';
import BackToTop from '../components/BackToTop.vue';
const route = useRoute();
const router = useRouter();
const { locale, localize, t } = useLocale();
const project = computed(() => projects.find(p => p.id === route.params.slug)!);
const leadImage = computed(() => project.value?.caseStudy && !project.value.videos.length ? project.value.gallery[0] : undefined);
const gallery = computed(() => project.value?.gallery.slice(leadImage.value ? 1 : 0) ?? []);
const next = computed(() => projects.length > 1 ? projects[(projects.findIndex(p => p.id === project.value?.id) + 1) % projects.length] : undefined);
const closing = ref(false);

function showExperience() {
 return router.push(projectPreviewLocation(localize('/experience'), project.value.id));
}

useReveal();
</script>
<template>
<main v-if="project" class="ml-[65px]">
 <Transition name="detail-close" @after-leave="showExperience">
 <div v-if="!closing" id="project-detail" class="relative min-h-dvh lg:grid lg:grid-cols-[var(--spacing-rail)_minmax(0,1fr)]">
  <ProjectList :active-id="project.id" on-project-page class="hidden lg:block"/>
  <div class="relative min-w-0"><div aria-hidden="true" class="absolute inset-y-0 left-0 hidden w-px bg-line lg:block"></div><div class="px-4 pt-6 lg:pr-[10px] lg:pl-4" data-reveal="up">
   <article class="pb-24">
    <header>
     <h1 id="project-title" tabindex="-1" class="-mt-[0.1em] -ml-[0.06em] font-display text-[36px] leading-[0.95] font-bold tracking-[-0.04em] uppercase lg:text-[4.5vw]">{{ project.title }}</h1>
     <TechBadgeList :ids="project.stack" :aria-label="t('projects.stack')" class="mt-5"/>
     <div class="mt-3"><ProjectLinks :project="project" large/></div>
     <ProjectNavigation :project-id="project.id" :next="next" class="mt-3"/>
    </header>
    <ProjectCaseStudy v-if="project.caseStudy" :key="project.id" :project="project" :study="project.caseStudy" :lead-image="leadImage"/>
    <template v-else>
    <div class="mt-12 flex max-w-[40em] flex-col gap-[1em] text-[13px] leading-[1.8] font-medium"><p v-for="paragraph in project.content[locale]" :key="paragraph">{{ paragraph }}</p></div>
    <ProjectVideos v-if="project.videos.length" :key="project.id" :videos="project.videos" class="mt-12"/>
    <section v-if="project.features[locale].length" class="mt-[100px]" aria-labelledby="features-title"><h2 id="features-title" class="font-display text-xl leading-none font-bold tracking-[-0.04em] uppercase">{{ t('projects.features') }}</h2><ul class="mt-[30px] flex flex-col gap-y-[1em] text-xs leading-[1.8] font-bold"><li v-for="feature in project.features[locale]" :key="feature" class="relative pl-[1.5em] before:absolute before:top-[0.8em] before:left-0 before:h-px before:w-[1em] before:bg-rule">{{ feature }}</li></ul></section>
    </template>
    <ProjectBentoGallery v-if="gallery.length && project.galleryLayout === 'bento'" :key="project.id" :title="project.title" :images="gallery"/>
    <section v-else-if="gallery.length" class="mt-[100px] flex flex-col gap-2.5" :aria-label="t('projects.media')">
     <ProjectFigure v-for="(image, i) in gallery" :key="image.src" :image="image" :fallback-alt="`${project.title} — ${i + 1}`" :loading="i === 0 && !project.videos.length ? 'eager' : 'lazy'" data-reveal="up"/>
    </section>
   </article>
  </div></div>
 </div>
 </Transition>
 <BackToTop v-if="!closing" focus-target="project-title"/>
 <PageEndNavigation v-if="!closing" :label="t('nav.continueToExperience')" @advance="closing = true"/>
</main>
</template>

<style scoped>
.detail-close-leave-active {
 pointer-events: none;
 transition: opacity 220ms ease-out, transform 220ms ease-out;
}

.detail-close-leave-to {
 opacity: 0;
 transform: translateY(-0.75rem);
}
</style>
