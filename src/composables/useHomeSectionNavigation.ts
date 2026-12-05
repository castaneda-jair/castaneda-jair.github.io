import { onBeforeUnmount, onMounted, watch, type Ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { homeSectionPath, isHomeSection, type HomeSection } from '../lib/paths';
import { activeSection, sectionRequest } from './navigation';
import { useLocale } from './useLocale';

const scrollKeys = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '];

export function useHomeSectionNavigation(main: Ref<HTMLElement | undefined>, { fromProject = false } = {}) {
 const route = useRoute();
 const router = useRouter();
 const { localize } = useLocale();
 const requestedSection = (): HomeSection => isHomeSection(route.params.section) ? route.params.section : 'top';

 let listeners: AbortController | undefined;
 let sections: HTMLElement[] = [];
 let scrollTarget: HTMLElement | undefined;
 let scrollPath: string | undefined;

 function scrollToSection(id: HomeSection, animate = true) {
  const section = sections.find(element => element.id === id);
  if (!section) return;
  const smooth = animate && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  scrollTarget = smooth && Math.abs(section.getBoundingClientRect().top) > 2 ? section : undefined;
  activeSection.value = id;
  section.scrollIntoView({ behavior: smooth ? 'smooth' : 'instant', block: 'start' });
 }

 function syncVisibleSection() {
  if (route.name !== 'home') return;
  if (scrollTarget && Math.abs(scrollTarget.getBoundingClientRect().top) > 2) return;
  scrollTarget = undefined;

  const id = sections.find(section => section.getBoundingClientRect().bottom > window.innerHeight / 2)?.id;
  if (!isHomeSection(id)) return;
  activeSection.value = id;

  // Keep the same history entry and avoid a second scroll after updating the URL.
  const path = localize(homeSectionPath(id));
  if (scrollPath || path === route.path) return;
  scrollPath = path;
  void router.replace({ path, query: route.query }).then(failure => {
   scrollPath = undefined;
   if (!failure) syncVisibleSection();
  });
 }

 function releaseScrollTarget() {
  scrollTarget = undefined;
 }

 onMounted(() => {
  if (!main.value) return;
  sections = Array.from(main.value.querySelectorAll<HTMLElement>(':scope > section'));
  const initial = requestedSection();
  const experience = sections.find(section => section.id === 'experience');

  if (initial === 'experience' && fromProject && experience) {
   const sectionTop = experience.getBoundingClientRect().top + window.scrollY;
   window.scrollTo({ top: Math.max(0, sectionTop - window.innerHeight), behavior: 'instant' });
   experience.focus({ preventScroll: true });
   scrollToSection(initial);
  } else {
   scrollToSection(initial, false);
  }

  listeners = new AbortController();
  const options = { passive: true, signal: listeners.signal };
  window.addEventListener('scroll', syncVisibleSection, options);
  window.addEventListener('resize', syncVisibleSection, options);
  window.addEventListener('wheel', releaseScrollTarget, options);
  window.addEventListener('pointerdown', releaseScrollTarget, options);
  window.addEventListener('keydown', event => {
   if (scrollKeys.includes(event.key)) releaseScrollTarget();
  }, options);
 });

 watch(requestedSection, section => {
  if (route.name === 'home' && route.path !== scrollPath && activeSection.value !== section) {
   scrollToSection(section);
  }
 });
 watch(sectionRequest, request => {
  if (request && route.name === 'home') scrollToSection(request.id);
 });
 onBeforeUnmount(() => listeners?.abort());
}
