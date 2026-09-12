<script setup lang="ts">
import { useRouter } from 'vue-router'
import type { BookItem } from '@/types/book'

defineProps<{
  items: BookItem[]
  sort: string
}>()

const emit = defineEmits<{
  'update:sort': [string]
}>()

const router = useRouter()
// const sorts = [
//   { key: 'recommend', label: '推荐' },
//   { key: 'latest', label: '最新' },
//   { key: 'hot', label: '最热' },
// ]

function formatReaders(n: number) {
  if (n >= 10000) return `${(n / 10000).toFixed(1).replace(/\.0$/, '')}w人在读`
  return `${n}人在读`
}
</script>

<template>
  <section class="grid-wrap">
    <div class="tabs">
<!--      <button-->
<!--        v-for="s in sorts"-->
<!--        :key="s.key"-->
<!--        type="button"-->
<!--        :class="{ on: sort === s.key }"-->
<!--        @click="emit('update:sort', s.key)"-->
<!--      >-->
<!--        {{ s.label }}-->
<!--      </button>-->
    </div>
    <div class="grid">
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
        <p class="summary">{{ item.summary }}</p>
        <div class="meta">
          <em>{{ item.category }}</em>
          <span>{{ formatReaders(item.readers) }}</span>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped lang="scss">
.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
  button {
    height: 34px;
    padding: 0 14px;
    border: 0;
    border-radius: 10px;
    background: transparent;
    color: #64748b;
    cursor: pointer;
    &.on {
      background: #e8f1ff;
      color: #1677ff;
      font-weight: 600;
    }
  }
}
.grid {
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
  aspect-ratio: 120 / 165;
  border-radius: 10px;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 12px;
  transition: transform 0.25s ease;
}
h3 {
  margin: 0;
  font-size: 14px;
  color: #0f172a;
  line-height: 1.4;
}
.author {
  margin: 6px 0;
  font-size: 12px;
  color: #64748b;
}
.summary {
  margin: 0 0 10px;
  font-size: 12px;
  color: #94a3b8;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.meta {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  em {
    font-style: normal;
    color: #1677ff;
    background: #e8f1ff;
    padding: 2px 8px;
    border-radius: 6px;
  }
  span {
    color: #94a3b8;
  }
}
@media (max-width: 1200px) {
  .grid {
    grid-template-columns: repeat(4, 1fr);
  }
}
@media (max-width: 1000px) {
  .grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
@media (max-width: 640px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
