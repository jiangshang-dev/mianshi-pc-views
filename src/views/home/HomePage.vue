<script setup lang="ts">
import { onMounted, ref } from 'vue'
import HomeHero from '@/components/home/HomeHero.vue'
import QuickEntry from '@/components/home/QuickEntry.vue'
import TechCategory from '@/components/home/TechCategory.vue'
import FeaturedBooks from '@/components/home/FeaturedBooks.vue'
import HotTopics from '@/components/home/HotTopics.vue'
import PointsRanking from '@/components/home/PointsRanking.vue'
import HomeBanner from '@/components/home/HomeBanner.vue'
import { bookApi, forumApi, questionApi } from '@/api'
import { countText } from '@/utils/format'
import {
  mockFeaturedBooks,
  mockHotTopics,
  mockTechCategories,
} from '@/mock/home'
import type { HomeBookItem, HomeTechCategory, HomeTopicItem } from '@/types/home'
import type { Category, ForumPost } from '@/types/models'

const categories = ref<HomeTechCategory[]>([...mockTechCategories])
const books = ref<HomeBookItem[]>([...mockFeaturedBooks])
const topics = ref<HomeTopicItem[]>([...mockHotTopics])
const topicPool = ref<HomeTopicItem[]>([...mockHotTopics])
const topicOffset = ref(0)

const catIcons = ['☕', '🛠️', '💻', '🗄️', '🤖', '🍃', '🏗️', '🕸️', '☁️', '⋯']

function mapCategories(cats: Category[]): HomeTechCategory[] {
  const top = cats.slice(0, 9).map((c, i) => ({
    id: c.id || `cat-${i}`,
    name: c.name,
    countLabel: c.articleCount ? `${c.articleCount} 道题` : '精选题库',
    icon: catIcons[i] || '📘',
    query: c.name,
  }))
  while (top.length < 9) {
    const fallback = mockTechCategories[top.length]
    if (!fallback) break
    top.push(fallback)
  }
  top.push(mockTechCategories[mockTechCategories.length - 1])
  return top.slice(0, 10)
}

function mapTopics(posts: ForumPost[]): HomeTopicItem[] {
  return posts.slice(0, 10).map((p, i) => ({
    id: p.id,
    title: p.title || p.content || '热门讨论',
    heatLabel: countText(p.viewCount || p.likeCount || 1000 + i * 200).replace('万', 'w'),
    rank: i + 1,
  }))
}

function refreshTopics() {
  const pool = topicPool.value
  if (pool.length <= 5) {
    topics.value = pool.slice(0, 5)
    return
  }
  topicOffset.value = (topicOffset.value + 5) % pool.length
  const next: HomeTopicItem[] = []
  for (let i = 0; i < 5; i++) {
    const item = pool[(topicOffset.value + i) % pool.length]
    next.push({ ...item, rank: i + 1 })
  }
  topics.value = next
}

onMounted(async () => {
  const cats = await questionApi.categories().catch(() => [] as Category[])
  if (cats.length) {
    categories.value = mapCategories(cats)
  }

  const bookPage = await bookApi.list({ pageNo: 1, pageSize: 5 }).catch(() => ({ records: [] as import('@/types/home').BookItem[] }))
  const bookRows = bookPage.records || []
  if (bookRows.length) {
    books.value = bookRows.slice(0, 5).map((b) => ({
      id: b.id,
      title: b.title || '未命名图书',
      authorName: b.authorName || '码上 Offer',
      coverUrl: b.coverUrl || '',
      tag: b.tag || b.categoryName || '技术',
    }))
  }

  const postPage = await forumApi
    .posts({ pageNo: 1, pageSize: 12, sort: 'hot' })
    .catch(() => ({ records: [] as ForumPost[] }))
  const posts = postPage.records || []
  if (posts.length) {
    topicPool.value = mapTopics(posts)
    topics.value = topicPool.value.slice(0, 5).map((t, i) => ({ ...t, rank: i + 1 }))
  }
})
</script>

<template>
  <div class="home">
    <HomeHero />
    <div class="page-wrap body">
      <QuickEntry />
      <div class="main">
        <div class="left">
          <TechCategory :items="categories" />
          <FeaturedBooks :items="books" />
        </div>
        <aside class="right">
          <HotTopics :items="topics" @refresh="refreshTopics" />
          <PointsRanking />
        </aside>
      </div>
      <HomeBanner />
    </div>
  </div>
</template>

<style scoped>
.home {
  background: #f5f8fc;
  padding-bottom: 40px;
}
.body {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding-top: 20px;
}
.main {
  display: grid;
  grid-template-columns: minmax(0, 2fr) 380px;
  gap: 20px;
  align-items: start;
}
.left,
.right {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}
@media (max-width: 1200px) {
  .main {
    grid-template-columns: minmax(0, 1fr) 320px;
  }
}
@media (max-width: 1000px) {
  .main {
    grid-template-columns: 1fr;
  }
}
</style>
