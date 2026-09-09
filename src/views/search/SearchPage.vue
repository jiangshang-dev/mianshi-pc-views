<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { blogApi, forumApi, questionApi } from '@/api'
import type { BlogArticle, ForumPost, QuestionItem } from '@/types/models'

const route = useRoute()
const router = useRouter()
const q = ref('')
const questions = ref<QuestionItem[]>([])
const blogs = ref<BlogArticle[]>([])
const posts = ref<ForumPost[]>([])

async function search(keyword: string) {
  q.value = keyword
  if (!keyword.trim()) return
  const [qs, bs, fs] = await Promise.all([
    questionApi.search(keyword).catch(() => []),
    blogApi.articles({ q: keyword, pageNo: 1, pageSize: 10 }).catch(() => ({ records: [] as BlogArticle[] })),
    forumApi.posts({ keyword, pageNo: 1, pageSize: 10 }).catch(() => ({ records: [] as ForumPost[] })),
  ])
  questions.value = qs
  blogs.value = bs.records || []
  posts.value = fs.records || []
}

onMounted(() => search(String(route.query.q || '')))
watch(() => route.query.q, (v) => search(String(v || '')))
</script>

<template>
  <div class="page-wrap">
    <h1>搜索「{{ q }}」</h1>
    <div class="ms-card block">
      <h3>题目</h3>
      <div v-for="item in questions" :key="item.id" class="row" @click="router.push(`/bank/${item.id}`)">{{ item.title }}</div>
      <div v-if="!questions.length" class="empty">没有匹配题目</div>
    </div>
    <div class="ms-card block">
      <h3>专栏</h3>
      <div v-for="item in blogs" :key="item.id" class="row" @click="router.push(`/blog/${item.id}`)">{{ item.title }}</div>
      <div v-if="!blogs.length" class="empty">没有匹配专栏</div>
    </div>
    <div class="ms-card block">
      <h3>广场</h3>
      <div v-for="item in posts" :key="item.id" class="row" @click="router.push(`/square/${item.id}`)">{{ item.title }}</div>
      <div v-if="!posts.length" class="empty">没有匹配帖子</div>
    </div>
  </div>
</template>

<style scoped>
.block { padding: 16px 20px; margin-bottom: 16px; }
.row { padding: 10px 0; border-bottom: 1px solid #f3f4f6; cursor: pointer; }
.empty { color: #9ca3af; padding: 12px 0; }
</style>
