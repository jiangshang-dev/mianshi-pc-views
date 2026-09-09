<script setup lang="ts">
defineProps<{
  avatar?: string
  name: string
  time?: string
  category?: string
  title?: string
  summary?: string
  cover?: string
  like?: string
  comment?: string
  star?: string
  featured?: boolean
  member?: boolean
}>()
defineEmits<{ like: []; comment: []; star: []; share: [] }>()
</script>
<template>
  <article class="ms-card clickable post">
    <div class="who">
      <a-avatar :src="avatar" :size="44">{{ name.slice(0, 1) }}</a-avatar>
      <div>
        <div class="name">
          {{ name }}
          <em v-if="featured">精华</em>
          <i v-if="member">VIP</i>
        </div>
        <div class="sub">{{ time }} · {{ category }}</div>
      </div>
    </div>
    <div class="row">
      <div>
        <h3>{{ title }}</h3>
        <p>{{ summary }}</p>
        <span v-if="category" class="tag">{{ category }}</span>
      </div>
      <img v-if="cover" :src="cover" alt="" />
    </div>
    <div class="ops">
      <span @click.stop="$emit('like')">赞 {{ like }}</span>
      <span @click.stop="$emit('comment')">评论 {{ comment }}</span>
      <span @click.stop="$emit('star')">收藏 {{ star }}</span>
      <span @click.stop="$emit('share')">分享</span>
    </div>
  </article>
</template>
<style scoped>
.post { min-height: 135px; padding: 16px; }
.who { display: flex; gap: 10px; align-items: center; }
.name { font-weight: 600; display: flex; gap: 6px; align-items: center; }
.name em, .name i {
  font-style: normal;
  font-size: 11px;
  height: 18px;
  padding: 0 6px;
  border-radius: 4px;
  display: inline-flex;
  align-items: center;
}
.name em { background: #FFF2D8; color: #F59E0B; }
.name i { background: #FFF8E8; color: var(--orange); }
.sub { font-size: 12px; color: var(--text-muted); }
.row { display: grid; grid-template-columns: 1fr auto; gap: 16px; margin-top: 10px; }
h3 { margin: 0 0 6px; font-size: 16px; font-weight: 600; }
p {
  margin: 0;
  font-size: 13px;
  color: var(--text-secondary);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.tag {
  display: inline-flex;
  margin-top: 8px;
  height: 24px;
  padding: 0 10px;
  border-radius: var(--radius-pill);
  background: #F3F4F6;
  color: var(--text-muted);
  font-size: 12px;
  align-items: center;
}
img { width: 160px; height: 90px; object-fit: cover; border-radius: 8px; }
.ops {
  display: flex;
  gap: 18px;
  margin-top: 10px;
  font-size: 13px;
  color: #64748B;
}
.ops span { cursor: pointer; }
</style>
