<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import MarkdownView from '@/components/MarkdownView.vue'
import { blogApi } from '@/api'
import { useUserStore } from '@/stores/user'
import { countText, fileUrl, formatTime } from '@/utils/format'
import type { BlogArticle, BlogComment } from '@/types/models'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const article = ref<BlogArticle | null>(null)
const comments = ref<BlogComment[]>([])
const loading = ref(true)
const content = ref('')
const id = computed(() => String(route.params.id))

async function load() {
  loading.value = true
  try {
    article.value = await blogApi.detail(id.value)
    comments.value = await blogApi.comments(id.value).catch(() => [])
    const awarded = article.value?.readPoints ?? 0
    if (awarded > 0) {
      message.success(`阅读奖励 +${awarded} 积分`)
      await userStore.refreshExtras()
    }
  } catch (e) {
    message.error((e as Error).message)
  } finally {
    loading.value = false
  }
}

async function toggle(kind: 'like' | 'favorite') {
  if (!userStore.loggedIn) return router.push({ path: '/login', query: { redirect: route.fullPath } })
  const api = kind === 'like' ? blogApi.like : blogApi.favorite
  const r = await api(id.value)
  if (!article.value) return
  if (kind === 'like') {
    article.value.liked = r.on
    article.value.likeCount = r.count
  } else {
    article.value.favored = r.on
    article.value.favoriteCount = r.count
  }
}

async function send(parentId = '') {
  if (!userStore.loggedIn) return router.push({ path: '/login', query: { redirect: route.fullPath } })
  if (!content.value.trim()) return
  try {
    await blogApi.postComment(id.value, content.value.trim(), parentId)
    content.value = ''
    comments.value = await blogApi.comments(id.value)
    message.success('评论已发布')
  } catch (e) {
    message.error((e as Error).message)
  }
}

onMounted(load)
</script>

<template>
  <div class="page-wrap">
    <a-spin :spinning="loading">
      <div v-if="article" class="ms-card box">
        <a-alert
          v-if="article.vipLocked"
          type="warning"
          show-icon
          message="会员全文"
          description="开通会员后可阅读完整内容"
          style="margin-bottom: 16px"
        />
        <img v-if="article.coverUrl" class="cover" :src="fileUrl(article.coverUrl)" alt="" />
        <a-tag>{{ article.categoryName }}</a-tag>
        <h1>{{ article.title }}</h1>
        <div class="meta">
          {{ article.authorName }} · {{ formatTime(article.publishTime) }} · 阅读 {{ countText(article.viewCount) }}
        </div>
        <MarkdownView :content="article.content" />
        <div class="ops">
          <a-button :type="article.liked ? 'primary' : 'default'" @click="toggle('like')">点赞 {{ article.likeCount || 0 }}</a-button>
          <a-button :type="article.favored ? 'primary' : 'default'" @click="toggle('favorite')">收藏 {{ article.favoriteCount || 0 }}</a-button>
        </div>
        <h3>评论</h3>
        <a-textarea v-model:value="content" :rows="3" placeholder="写下你的想法" />
        <a-button type="primary" style="margin: 12px 0 20px" @click="send()">发布评论</a-button>
        <div v-for="c in comments" :key="c.id" class="cmt">
          <b>{{ c.nickname }}</b>
          <p>{{ c.content }}</p>
          <small>{{ formatTime(c.createTime) }}</small>
        </div>
      </div>
    </a-spin>
  </div>
</template>

<style scoped>
.box { padding: 24px 28px 36px; }
.cover { width: 100%; max-height: 320px; object-fit: cover; border-radius: 12px; margin-bottom: 16px; }
h1 { margin: 10px 0; }
.meta { color: #9ca3af; margin-bottom: 20px; }
.ops { display: flex; gap: 8px; margin: 24px 0; }
.cmt { padding: 12px 0; border-top: 1px solid #f3f4f6; }
.cmt p { margin: 6px 0; }
</style>
