<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { bookApi } from '@/api'
import { fileUrl } from '@/utils/format'
import type { BookItem } from '@/types/home'

const router = useRouter()
const loading = ref(true)
const books = ref<BookItem[]>([])

onMounted(async () => {
  try {
    const page = await bookApi.list({ pageNo: 1, pageSize: 24 })
    books.value = page.records || []
  } catch {
    books.value = []
  } finally {
    loading.value = false
  }
})

function openBook(item: BookItem) {
  if (!item.id) return
  router.push(`/book/${item.id}`)
}
</script>

<template>
  <div class="page-wrap books">
    <div class="hd">
      <h1>技术图书</h1>
      <p>与鸿蒙 App 共用书库数据</p>
    </div>
    <a-spin :spinning="loading">
      <div v-if="books.length" class="grid">
        <article v-for="item in books" :key="item.id" class="card" @click="openBook(item)">
          <div class="cover">
            <img v-if="item.coverUrl" :src="fileUrl(item.coverUrl)" :alt="item.title" />
            <span v-else>{{ (item.title || '书').slice(0, 1) }}</span>
          </div>
          <h3>{{ item.title }}</h3>
          <p>{{ item.authorName || '码上 Offer' }}</p>
        </article>
      </div>
      <div v-else class="empty">暂无图书</div>
    </a-spin>
  </div>
</template>

<style scoped>
.books { padding: 24px 0 40px; }
.hd h1 { margin: 0; font-size: 28px; }
.hd p { margin: 8px 0 20px; color: #64748b; }
.grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 16px;
}
.card {
  background: #fff;
  border-radius: 16px;
  padding: 12px;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
  cursor: pointer;
}
.cover {
  aspect-ratio: 3/4;
  border-radius: 10px;
  background: #e8f1ff;
  display: grid;
  place-items: center;
  overflow: hidden;
  margin-bottom: 10px;
}
.cover img { width: 100%; height: 100%; object-fit: cover; }
h3 { margin: 0; font-size: 14px; color: #0f172a; }
p { margin: 6px 0 0; font-size: 12px; color: #64748b; }
.empty { padding: 48px; text-align: center; color: #94a3b8; }
@media (max-width: 1200px) { .grid { grid-template-columns: repeat(4, 1fr); } }
@media (max-width: 800px) { .grid { grid-template-columns: repeat(2, 1fr); } }
</style>
