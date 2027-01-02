<script setup lang="ts">
defineProps({ lines: { type: Number, default: 1 } })
</script>

<template>
  <div aria-busy="true" class="tw:space-y-2 tw:motion-safe:animate-pulse">
    <div v-for="line in lines" :key="line" class="tw:h-3.5 tw:rounded tw:bg-muted" />
  </div>
</template>
