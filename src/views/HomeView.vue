<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useLocale } from '../composables/useLocale';
import { activeSection, sectionRequest } from '../composables/navigation';
import { useReveal } from '../composables/useReveal';
import Typewriter from '../components/Typewriter.vue';
import DecemberSnow from '../components/DecemberSnow.vue';
import ProjectsSection from '../components/ProjectsSection.vue';
import ExperienceSection from '../components/ExperienceSection.vue';
import AboutSection from '../components/AboutSection.vue';
const { t, localize } = useLocale();
const route = useRoute();
const router = useRouter();
const main = ref<HTMLElement>();
const previewId = router.options.history.state.projectPreview;
const restoredPreviewId = typeof previewId === 'string' ? previewId : undefined;
let sectionListeners: AbortController | undefined;
let sections: HTMLElement[] = [];
let scrollTarget: HTMLElement | undefined;
let scrollPath: string | undefined;

function goToSection(id: string, animate = true) {
 const section = sections.find(section => section.id === id);
 if (!section) return;
 const smooth = animate && !matchMedia('(prefers-reduced-motion: reduce)').matches;
 scrollTarget = smooth && Math.abs(section.getBoundingClientRect().top) > 2 ? section : undefined;
 activeSection.value = id;
 section.scrollIntoView({ behavior: smooth ? 'smooth' : 'instant', block: 'start' });
}

function updateSection() {
 if (route.name !== 'home') return;
 if (scrollTarget && Math.abs(scrollTarget.getBoundingClientRect().top) > 2) return;
 scrollTarget = undefined;

 const visible = sections.find(section => section.getBoundingClientRect().bottom > window.innerHeight / 2);
 if (!visible) return;
 activeSection.value = visible.id;

 // Scroll updates the current history entry without moving the viewport again.
 const path = localize(visible.id === 'top' ? '/' : `/${visible.id}`);
 if (scrollPath || path === route.path) return;
 scrollPath = path;
 void router.replace({ path, query: route.query }).then(failure => {
  scrollPath = undefined;
  if (!failure) updateSection();
 });
}

function releaseScrollTarget() {
 scrollTarget = undefined;
}

useReveal();
onMounted(() => {
 const initial = String(route.params.section || 'top');
 if (!main.value) return;
 sections = Array.from(main.value.querySelectorAll<HTMLElement>(':scope > section'));
 const experienceSection = sections.find(section => section.id === 'experience');
 if (initial === 'experience' && restoredPreviewId && experienceSection) {
  const sectionTop = experienceSection.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: Math.max(0, sectionTop - window.innerHeight), behavior: 'instant' });
  experienceSection.focus({ preventScroll: true });
  goToSection(initial);
 } else {
  goToSection(initial, false);
 }

 sectionListeners = new AbortController();
 const options = { passive: true, signal: sectionListeners.signal };
 window.addEventListener('scroll', updateSection, options);
 window.addEventListener('resize', updateSection, options);
 window.addEventListener('wheel', releaseScrollTarget, options);
 window.addEventListener('pointerdown', releaseScrollTarget, options);
 window.addEventListener('keydown', event => {
  if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) releaseScrollTarget();
 }, options);
});
watch(() => route.params.section, section => {
 if (route.name === 'home' && route.path !== scrollPath && activeSection.value !== (section || 'top')) {
  goToSection(String(section || 'top'));
 }
});
watch(sectionRequest, request => { if (request && route.name === 'home') goToSection(request.id); });
onBeforeUnmount(() => sectionListeners?.abort());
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
