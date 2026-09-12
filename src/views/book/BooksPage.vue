<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { bookApi } from '@/api'
import { fileUrl } from '@/utils/format'
import { mockFeaturedBooks } from '@/mock/home'
import type { BookItem } from '@/types/home'

const router = useRouter()
const loading = ref(true)
const books = ref<BookItem[]>([])

onMounted(async () => {
  try {
    const page = await bookApi.list({ pageNo: 1, pageSize: 24 })
    books.value = page.records || []
  } catch {
    books.value = mockFeaturedBooks.map((b) => ({
      id: b.id,
      title: b.title,
      authorName: b.authorName,
      coverUrl: b.coverUrl,
      tag: b.tag,
    }))
  } finally {
    loading.value = false
  }
})

function openBook(item: BookItem) {
  if (!item.id || item.id.startsWith('mock-')) {
    router.push({ path: '/search', query: { q: item.title || '' } })
    return
  }
  router.push(`/book/${item.id}`)
}
</script>

<template>
  <div class="page-wrap books">
    <div class="hd">
      <h1>技术图书</h1>
      <p>精选经典技术书籍，配合题库与专栏系统学习</p>
    </div>
    <div v-if="loading" class="empty">加载中...</div>
    <div v-else class="grid">
      <button
        v-for="item in books"
        :key="item.id"
        type="button"
        class="card"
        @click="openBook(item)"
      >
        <div class="cover">
          <img v-if="fileUrl(item.coverUrl)" :src="fileUrl(item.coverUrl)" :alt="item.title" />
          <span v-else>{{ (item.title || '书').slice(0, 2) }}</span>
        </div>
        <b>{{ item.title }}</b>
        <em>{{ item.authorName || '码上 Offer' }}</em>
        <i v-if="item.tag || item.categoryName">{{ item.tag || item.categoryName }}</i>
      </button>
    </div>
  </div>
</template>

<style scoped>
.books {
  padding: 24px 0 40px;
}
.hd h1 {
  margin: 0;
  font-size: 28px;
  color: #0f172a;
}
.hd p {
  margin: 8px 0 20px;
  color: #64748b;
}
.grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 18px;
}
.card {
  border: 0;
  background: #fff;
  border-radius: 16px;
  padding: 16px;
  text-align: left;
  cursor: pointer;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}
.card:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
}
.cover {
  width: 100%;
  aspect-ratio: 3 / 4;
  border-radius: 8px;
  overflow: hidden;
  background: linear-gradient(160deg, #dbeafe, #eff6ff);
  display: grid;
  place-items: center;
  color: #1677ff;
  font-weight: 700;
}
.cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.card b {
  display: block;
  margin-top: 10px;
  color: #0f172a;
  font-size: 14px;
  line-height: 1.4;
  min-height: 40px;
}
.card em {
  display: block;
  margin-top: 4px;
  font-style: normal;
  color: #64748b;
  font-size: 12px;
}
.card i {
  display: inline-flex;
  margin-top: 8px;
  height: 22px;
  padding: 0 8px;
  border-radius: 6px;
  background: #eef5ff;
  color: #365a7c;
  font-style: normal;
  font-size: 12px;
  align-items: center;
}
.empty {
  color: #94a3b8;
  padding: 40px 0;
  text-align: center;
}
@media (max-width: 1200px) {
  .grid {
    grid-template-columns: repeat(4, 1fr);
  }
}
@media (max-width: 800px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
