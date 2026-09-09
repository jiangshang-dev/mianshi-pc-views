<script setup lang="ts">
defineProps<{
  title: string
  updated?: string
}>()
</script>

<template>
  <div class="page-wrap">
    <article class="ms-card doc">
      <h1>{{ title }}</h1>
      <p v-if="updated" class="updated">更新日期：{{ updated }}</p>
      <div class="body">
        <slot />
      </div>
    </article>
  </div>
</template>

<style scoped>
.doc { padding: 32px 36px 40px; margin: 24px 0 16px; }
h1 { margin: 0 0 8px; font-size: 28px; font-weight: 700; }
.updated { margin: 0 0 20px; font-size: 13px; color: var(--text-muted); }
.body :deep(h2) {
  margin: 24px 0 10px;
  font-size: 18px;
  font-weight: 650;
}
.body :deep(p),
.body :deep(li) {
  font-size: 14px;
  line-height: 1.8;
  color: var(--text-secondary);
}
.body :deep(ul) { padding-left: 1.2em; margin: 0 0 8px; }
.body :deep(a) { color: var(--orange-soft); }
.body :deep(a:hover) { text-decoration: underline; }
</style>
