<script setup lang="ts">
defineProps<{
  cover?: string
  fallback: string
  title: string
  summary?: string
  author?: string
  date?: string
  views?: string
  likes?: string
  tag?: string
}>()
</script>
<template>
  <article class="ms-card clickable art">
    <img v-if="cover" :src="cover" alt="" />
    <div v-else class="cover">{{ fallback }}</div>
    <div class="body">
      <h3>{{ title }}</h3>
      <p>{{ summary }}</p>
      <div class="meta">
        <span>{{ author }}</span>
        <span>{{ date }}</span>
        <em v-if="tag">{{ tag }}</em>
        <span v-if="views">阅读 {{ views }}</span>
        <span v-if="likes">赞 {{ likes }}</span>
      </div>
    </div>
  </article>
</template>
<style scoped>
.art {
  height: 92px;
  padding: 12px;
  display: grid;
  grid-template-columns: 150px 1fr;
  gap: 12px;
  align-items: center;
}
img, .cover {
  width: 150px;
  height: 72px;
  object-fit: cover;
  border-radius: 8px;
  background: var(--bg-yellow-light);
}
.cover {
  display: grid;
  place-items: center;
  color: var(--orange-soft);
  font-weight: 700;
}
h3 { margin: 0; font-size: 16px; font-weight: 600; line-height: 1.3; }
p {
  margin: 4px 0 0;
  font-size: 13px;
  color: var(--text-secondary);
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.meta {
  margin-top: 6px;
  display: flex;
  gap: 10px;
  font-size: 12px;
  color: var(--text-muted);
  align-items: center;
}
.meta em {
  font-style: normal;
  background: #F3F4F6;
  padding: 0 8px;
  height: 20px;
  border-radius: 4px;
  display: inline-flex;
  align-items: center;
}
</style>
