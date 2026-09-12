<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { blogApi, favoriteApi, forumApi } from '@/api'
import { useUserStore } from '@/stores/user'
import { fileUrl, formatTime, fromNow } from '@/utils/format'
import type { BlogArticle, FavoriteQuestion, ForumPost } from '@/types/models'

const router = useRouter()
const userStore = useUserStore()

const tab = ref<'question' | 'blog' | 'forum'>('question')
const loading = ref(true)
const questions = ref<FavoriteQuestion[]>([])
const blogs = ref<BlogArticle[]>([])
const posts = ref<ForumPost[]>([])

const tabs = [
  { id: 'question' as const, name: '面试题' },
  { id: 'blog' as const, name: '精选专栏' },
  { id: 'forum' as const, name: '论坛帖子' },
]

const emptyText = computed(() => {
  if (tab.value === 'blog') return '还没有收藏专栏文章'
  if (tab.value === 'forum') return '还没有收藏论坛帖子'
  return '还没有收藏面试题'
})

const currentEmpty = computed(() => {
  if (tab.value === 'blog') return !blogs.value.length
  if (tab.value === 'forum') return !posts.value.length
  return !questions.value.length
})

async function load() {
  if (!userStore.loggedIn) {
    router.replace({ path: '/login', query: { redirect: '/favorites' } })
    return
  }
  loading.value = true
  try {
    const uid = userStore.user?.id
    const [qs, bs, fs] = await Promise.all([
      uid ? favoriteApi.questions(uid).catch(() => [] as FavoriteQuestion[]) : Promise.resolve([] as FavoriteQuestion[]),
      blogApi.favorites().catch(() => [] as BlogArticle[]),
      forumApi.favorites().catch(() => [] as ForumPost[]),
    ])
    questions.value = qs || []
    blogs.value = bs || []
    posts.value = fs || []
  } catch (e) {
    message.error((e as Error).message || '加载收藏失败')
  } finally {
    loading.value = false
  }
}

function openQuestion(item: FavoriteQuestion) {
  router.push(`/bank/${item.questionId}`)
}

function openBlog(item: BlogArticle) {
  if (item.id) router.push(`/blog/${item.id}`)
}

function openPost(item: ForumPost) {
  if (item.id) router.push(`/square/${item.id}`)
}

function postTitle(item: ForumPost) {
  return item.title || item.summary || '未命名帖子'
}

onMounted(load)
</script>

<template>
  <div class="fav-page">
    <div class="page-wrap">
      <header class="head">
        <h1>我的收藏</h1>
        <p>同步 App 收藏：面试题、专栏与论坛内容</p>
      </header>

      <div class="tabs">
        <button
          v-for="item in tabs"
          :key="item.id"
          type="button"
          :class="{ active: tab === item.id }"
          @click="tab = item.id"
        >
          {{ item.name }}
          <span v-if="item.id === 'question'">{{ questions.length }}</span>
          <span v-else-if="item.id === 'blog'">{{ blogs.length }}</span>
          <span v-else>{{ posts.length }}</span>
        </button>
      </div>

      <a-spin :spinning="loading">
        <div class="panel ms-card">
          <template v-if="tab === 'question'">
            <button
              v-for="item in questions"
              :key="item.id"
              type="button"
              class="row"
              @click="openQuestion(item)"
            >
              <div class="main">
                <strong>{{ item.questionTitle || '未命名题目' }}</strong>
                <p>{{ formatTime(item.createTime) || '—' }}</p>
              </div>
              <span class="go">查看</span>
            </button>
          </template>

          <template v-else-if="tab === 'blog'">
            <button
              v-for="item in blogs"
              :key="item.id"
              type="button"
              class="row blog"
              @click="openBlog(item)"
            >
              <img v-if="item.coverUrl" :src="fileUrl(item.coverUrl)" alt="" />
              <div class="main">
                <strong>{{ item.title }}</strong>
                <p>{{ [item.categoryName, formatTime(item.publishTime)].filter(Boolean).join(' · ') }}</p>
              </div>
              <span class="go">查看</span>
            </button>
          </template>

          <template v-else>
            <button
              v-for="item in posts"
              :key="item.id"
              type="button"
              class="row forum"
              @click="openPost(item)"
            >
              <a-avatar :size="44" :src="fileUrl(item.avatar)">{{ (item.nickname || '?').slice(0, 1) }}</a-avatar>
              <div class="main">
                <strong>{{ postTitle(item) }}</strong>
                <p>{{ [item.nickname || item.categoryName, fromNow(item.createTime)].filter(Boolean).join(' · ') }}</p>
              </div>
              <span class="go">查看</span>
            </button>
          </template>

          <div v-if="!loading && currentEmpty" class="empty">{{ emptyText }}</div>
        </div>
      </a-spin>
    </div>
  </div>
</template>

<style scoped lang="scss">
.fav-page {
  padding: 24px 0 48px;
}
.head {
  margin-bottom: 18px;
  h1 {
    margin: 0;
    font-size: 28px;
    color: #0f172a;
  }
  p {
    margin: 8px 0 0;
    color: #64748b;
  }
}
.tabs {
  display: flex;
  gap: 10px;
  margin-bottom: 16px;
  button {
    height: 40px;
    padding: 0 16px;
    border-radius: 999px;
    border: 1px solid #e8eef5;
    background: #fff;
    color: #64748b;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    span {
      min-width: 20px;
      height: 20px;
      padding: 0 6px;
      border-radius: 999px;
      background: #f1f5f9;
      color: #64748b;
      font-size: 12px;
      line-height: 20px;
    }
    &.active {
      background: #1677ff;
      border-color: #1677ff;
      color: #fff;
      span {
        background: rgba(255, 255, 255, 0.2);
        color: #fff;
      }
    }
  }
}
.ms-card {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.05);
  padding: 8px 20px;
  min-height: 240px;
}
.row {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 0;
  border: 0;
  border-bottom: 1px solid #eef2f7;
  background: transparent;
  cursor: pointer;
  text-align: left;
  &:last-child {
    border-bottom: 0;
  }
  img {
    width: 64px;
    height: 48px;
    object-fit: cover;
    border-radius: 8px;
    flex-shrink: 0;
  }
  strong {
    display: block;
    color: #0f172a;
    font-size: 15px;
  }
  p {
    margin: 4px 0 0;
    color: #94a3b8;
    font-size: 12px;
  }
  .main {
    flex: 1;
    min-width: 0;
  }
  .go {
    color: #1677ff;
    font-size: 13px;
    flex-shrink: 0;
  }
}
.empty {
  padding: 48px 0;
  text-align: center;
  color: #94a3b8;
}
</style>
