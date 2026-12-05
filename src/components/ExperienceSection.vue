<script setup lang="ts">
import Section from './Section.vue';
import ExperienceRole from './ExperienceRole.vue';
import { companies, experience } from '../lib/content';
import { education } from '../data/education';
import { site } from '../config/site';
import { useLocale } from '../composables/useLocale';
const { locale, t } = useLocale();
const currentRoleId = experience.find(role => role.end === null)?.id;
const dash = 'relative pl-[1.5em] before:absolute before:top-[0.8em] before:left-0 before:h-px before:w-[1em] before:bg-rule';
</script>
<template>
<Section id="experience" :title="t('experience.title')" :reveal="false" fit>
 <a v-if="site.cvUrl" :href="site.cvUrl" download class="mb-12 inline-flex h-[35px] items-center rounded-[4px] bg-chip px-2.5 font-display text-xs font-bold uppercase transition-colors duration-200 hover:bg-hot hover:text-ink active:bg-hot-pressed active:text-white">{{ t('experience.cv') }} ↓</a>
 <ol class="flex flex-col gap-y-[2.5em]">
  <li v-for="(group, groupIndex) in companies" :key="group.company" data-reveal="up" :data-reveal-delay="Math.min(groupIndex, 8) * 60">
   <h3 class="font-display text-sm leading-normal font-bold">
    <a v-if="group.url" :href="group.url" target="_blank" rel="noopener noreferrer" class="transition-colors duration-200 hover:text-white/70">{{ group.company }} <span aria-hidden="true" class="text-xs text-dim">↗</span></a>
    <template v-else>{{ group.company }}</template>
   </h3>
   <p class="mt-0.5 font-mono text-[10px] tracking-wider text-dim uppercase">{{ [group.employment?.[locale], group.location?.[locale]].filter(Boolean).join(' · ') }}</p>
   <ol class="mt-3 flex flex-col gap-4 border-l border-rule pl-4">
    <ExperienceRole v-for="role in group.roles" :key="role.id" :role="role" :multiple-roles="group.roles.length > 1" :current="role.id === currentRoleId" :highlight-expanded="!currentRoleId"/>
   </ol>
  </li>
 </ol>
 <div role="group" aria-labelledby="experience-education-title" class="mt-[100px] lg:mt-auto lg:mb-0 lg:pt-8">
  <h3 id="experience-education-title" class="font-display text-xl leading-none font-bold tracking-[-0.04em] uppercase lg:text-2xl">{{ t('info.education') }}</h3>
  <ul class="mt-[50px] flex flex-col gap-y-5 text-xs font-bold leading-[1.8] lg:mt-[min(32px,3vh)]"><li v-for="item in education" :key="item.school" :class="dash"><span class="block">{{ item.school }}</span><span v-if="item.degree" class="mt-0.5 block font-normal text-gray-300">{{ item.degree[locale] }}</span><span class="mt-1 block font-mono text-[11px] font-normal text-dim">{{ item.start }} — {{ item.end ?? t('experience.present') }}</span></li></ul>
 </div>
</Section>
</template>
