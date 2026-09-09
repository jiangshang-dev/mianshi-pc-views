<script setup lang="ts">
defineProps<{ value: string; label: string }>()
</script>
<template>
  <div class="stat">
    <b>{{ value }}</b>
    <span>{{ label }}</span>
  </div>
</template>
<style scoped>
.stat b { display: block; font-size: 22px; color: var(--text-main); line-height: 1.2; }
.stat span { color: var(--text-muted); font-size: 12px; }
</style>
