<script setup lang="ts">
import TechBadge from './TechBadge.vue';

defineProps<{ ids: readonly string[]; compact?: boolean }>();
</script>

<template>
 <ul v-if="ids.length" class="flex flex-wrap" :class="compact ? 'gap-[5px]' : 'gap-2'">
  <li v-for="id in ids" :key="id"><TechBadge :id="id" :compact="compact"/></li>
 </ul>
</template>
