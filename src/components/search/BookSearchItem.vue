<script setup lang="ts">
import { useRouter } from 'vue-router'
import HighlightText from './HighlightText.vue'
import type { SearchResultItem } from '@/types/search'

const props = defineProps<{ item: SearchResultItem; keyword: string }>()
const router = useRouter()

function open() {
  router.push(`/book/${props.item.id}`)
}

function countText(n?: number) {
  if (!n) return '0'
  if (n >= 10000) return `${(n / 10000).toFixed(1)}w`
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`
  return String(n)
}
</script>

<template>
  <div class="item">
    <div class="cover">
      <img v-if="item.cover" :src="item.cover" :alt="item.title" />
      <div v-else class="ph">BOOK</div>
    </div>
    <div class="body">
      <div class="top">
        <span class="tag">技术图书</span>
        <h3><HighlightText :text="item.title" :keyword="keyword" /></h3>
      </div>
      <p v-if="item.summary"><HighlightText :text="item.summary" :keyword="keyword" /></p>
      <div class="book-meta">
        <span v-if="item.author">作者：{{ item.author }}</span>
        <span v-if="item.publisher">出版社：{{ item.publisher }}</span>
      </div>
      <div class="tags">
        <span v-for="t in item.tags || []" :key="t">{{ t }}</span>
      </div>
      <div class="meta">
        <span>{{ countText(item.readers) }} 在读</span>
        <span>{{ countText(item.favorites) }} 收藏</span>
        <span>{{ item.publishTime || '—' }}</span>
      </div>
    </div>
    <button type="button" @click="open">查看详情</button>
  </div>
</template>

<style scoped lang="scss">
.item {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr) auto;
  gap: 14px;
  align-items: start;
  padding: 20px 0;
  border-bottom: 1px solid #eef2f7;
}
.cover {
  width: 72px;
  height: 96px;
  border-radius: 6px;
  overflow: hidden;
  background: #eef2f7;
  img,
  .ph {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .ph {
    display: grid;
    place-items: center;
    color: #94a3b8;
    font-size: 12px;
  }
}
.top {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.tag {
  background: #eef2ff;
  color: #4f46e5;
  border-radius: 6px;
  padding: 2px 8px;
  font-size: 12px;
}
h3 {
  margin: 0;
  font-size: 16px;
  color: #0f172a;
}
p {
  margin: 8px 0 0;
  color: #64748b;
  font-size: 13px;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.book-meta {
  margin-top: 8px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  color: #64748b;
  font-size: 12px;
}
.tags {
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  span {
    background: #f8fafc;
    color: #64748b;
    border-radius: 999px;
    padding: 2px 10px;
    font-size: 12px;
  }
}
.meta {
  margin-top: 10px;
  display: flex;
  gap: 14px;
  color: #94a3b8;
  font-size: 12px;
}
button {
  height: 34px;
  padding: 0 14px;
  border: 1px solid #dce6f2;
  border-radius: 8px;
  background: #fff;
  color: #334155;
  cursor: pointer;
  white-space: nowrap;
  &:hover {
    border-color: #1677ff;
    color: #1677ff;
  }
}
</style>
