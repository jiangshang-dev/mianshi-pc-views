<script setup lang="ts">
import { useRouter } from 'vue-router'
import SectionTitle from '@/components/common/SectionTitle.vue'
import type { ColumnItem } from '@/types/column'

defineProps<{
  items: ColumnItem[]
}>()

const router = useRouter()

function formatViews(n: number) {
  if (n >= 10000) return `${(n / 10000).toFixed(1).replace(/\.0$/, '')}w阅读`
  return `${n}阅读`
}
</script>

<template>
  <section>
    <SectionTitle title="精选专栏" />
    <div class="featured">
      <article
        v-for="item in items"
        :key="item.id"
        class="card"
        :class="item.tone || 'blue'"
        @click="router.push(`/blog/${item.id}`)"
      >
        <h3>{{ item.title }}</h3>
        <p>作者：{{ item.author }}</p>
        <div class="meta">
          <span>{{ item.articleCount }}篇</span>
          <span>{{ formatViews(item.views) }}</span>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped lang="scss">
.featured {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.card {
  border-radius: 20px;
  padding: 28px 26px;
  min-height: 150px;
  cursor: pointer;
  border: 1px solid #e8eef5;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  }
  &.orange {
    background: linear-gradient(135deg, #fff7ed, #ffedd5);
  }
  &.green {
    background: linear-gradient(135deg, #ecfdf5, #d1fae5);
  }
  &.blue {
    background: linear-gradient(135deg, #eff6ff, #dbeafe);
  }
  &.purple {
    background: linear-gradient(135deg, #f5f3ff, #ede9fe);
  }
}
h3 {
  margin: 0;
  font-size: 22px;
  color: #0f172a;
}
p {
  margin: 10px 0 18px;
  color: #64748b;
  font-size: 14px;
}
.meta {
  display: flex;
  gap: 16px;
  font-size: 13px;
  color: #475569;
}
@media (max-width: 800px) {
  .featured {
    grid-template-columns: 1fr;
  }
}
</style>
