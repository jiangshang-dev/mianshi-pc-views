<script setup lang="ts">
import { useRouter } from 'vue-router'
import SectionTitle from '@/components/common/SectionTitle.vue'
import type { BookItem } from '@/types/book'

defineProps<{
  title: string
  items: BookItem[]
  moreTo?: string
}>()

const router = useRouter()

function formatReaders(n: number) {
  if (n >= 10000) return `${(n / 10000).toFixed(1).replace(/\.0$/, '')}w人在读`
  return `${n}人在读`
}
</script>

<template>
  <section class="recommend">
    <SectionTitle :title="title" :more-to="moreTo || '/book'" />
    <div class="row">
      <article
        v-for="item in items"
        :key="item.id"
        class="card"
        @click="router.push(`/book/${item.id}`)"
      >
        <div class="cover" :style="{ background: item.cover }">
          <span>{{ item.title.slice(0, 2) }}</span>
        </div>
        <h3>{{ item.title }}</h3>
        <p class="author">{{ item.author }}</p>
        <div class="meta">
          <em>{{ item.category }}</em>
          <span>{{ formatReaders(item.readers) }}</span>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped lang="scss">
.row {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
}
.card {
  background: #fff;
  border: 1px solid #e8eef5;
  border-radius: 16px;
  padding: 14px;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
  cursor: pointer;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
    .cover {
      transform: scale(1.04);
    }
  }
}
.cover {
  width: 120px;
  height: 165px;
  margin: 0 auto 12px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 22px;
  font-weight: 700;
  transition: transform 0.25s ease;
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.15);
}
h3 {
  margin: 0;
  font-size: 14px;
  color: #0f172a;
  line-height: 1.4;
  min-height: 40px;
}
.author {
  margin: 6px 0;
  font-size: 12px;
  color: #64748b;
}
.meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  em {
    font-style: normal;
    color: #1677ff;
    background: #e8f1ff;
    border-radius: 6px;
    padding: 2px 8px;
  }
  span {
    color: #94a3b8;
  }
}
@media (max-width: 1200px) {
  .row {
    grid-template-columns: repeat(4, 1fr);
  }
}
@media (max-width: 1000px) {
  .row {
    grid-template-columns: repeat(3, 1fr);
  }
}
@media (max-width: 640px) {
  .row {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
