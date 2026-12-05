<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { useLocale } from '../composables/useLocale';
import Icon from './Icon.vue';

const props = defineProps<{ focusTarget?: string }>();
const { t } = useLocale();
const visible = ref(false);

function update() {
 visible.value = window.scrollY >= window.innerHeight;
}

function goToTop() {
 if (props.focusTarget) document.getElementById(props.focusTarget)?.focus({ preventScroll: true });
 window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
}

onMounted(() => {
 update();
 window.addEventListener('scroll', update, { passive: true });
 window.addEventListener('resize', update);
});
onBeforeUnmount(() => {
 window.removeEventListener('scroll', update);
 window.removeEventListener('resize', update);
});
</script>

<template>
 <button v-if="visible" type="button" class="fixed right-4 bottom-4 z-40 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-rule bg-chip px-3 font-mono text-xs text-white shadow-lg transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:right-6 sm:bottom-6" @click="goToTop">
  <Icon name="arrow-left" class="rotate-90" :size="14"/>
  {{ t('nav.backToTop') }}
 </button>
</template>
