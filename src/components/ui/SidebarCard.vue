<script setup lang="ts">
defineProps<{ title: string }>()
</script>
<template>
  <section class="ms-card side">
    <div class="hd">{{ title }}</div>
    <slot />
  </section>
</template>
<style scoped>
.side { padding: 20px; }
.hd {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 16px;
}
</style>
