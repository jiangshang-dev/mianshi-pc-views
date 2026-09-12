<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import {
  LikeFilled,
  LikeOutlined,
  StarFilled,
  StarOutlined,
} from '@ant-design/icons-vue'
import MarkdownView from '@/components/MarkdownView.vue'
import BlogCommentItem from '@/components/blog/BlogCommentItem.vue'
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
const replyTo = ref<BlogComment | null>(null)
const sending = ref(false)
const replySending = ref(false)
const id = computed(() => String(route.params.id))

const commentTotal = computed(() => {
  const walk = (rows: BlogComment[]): number =>
    rows.reduce((n, c) => n + 1 + walk(c.replies || []), 0)
  return walk(comments.value)
})

function ensureLogin() {
  if (userStore.loggedIn) return true
  router.push({ path: '/login', query: { redirect: route.fullPath } })
  return false
}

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
  if (!ensureLogin()) return
  try {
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
  } catch (e) {
    message.error((e as Error).message)
  }
}

function setReplyTarget(item: BlogComment) {
  if (!ensureLogin()) return
  replyTo.value = item
}

function clearReplyTarget() {
  replyTo.value = null
}

async function send() {
  if (!ensureLogin()) return
  const text = content.value.trim()
  if (!text) return
  sending.value = true
  try {
    await blogApi.postComment(id.value, text, '')
    content.value = ''
    comments.value = await blogApi.comments(id.value)
    message.success('评论已发布')
  } catch (e) {
    message.error((e as Error).message)
  } finally {
    sending.value = false
  }
}

async function sendReply(text: string) {
  if (!ensureLogin() || !replyTo.value) return
  replySending.value = true
  try {
    await blogApi.postComment(id.value, text, replyTo.value.id)
    clearReplyTarget()
    comments.value = await blogApi.comments(id.value)
    message.success('回复已发布')
  } catch (e) {
    message.error((e as Error).message)
  } finally {
    replySending.value = false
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
          <button
            type="button"
            class="icon-btn"
            :class="{ on: article.liked }"
            :title="article.liked ? '取消点赞' : '点赞'"
            @click="toggle('like')"
          >
            <LikeFilled v-if="article.liked" />
            <LikeOutlined v-else />
            <span>{{ article.likeCount || 0 }}</span>
          </button>
          <button
            type="button"
            class="icon-btn"
            :class="{ on: article.favored }"
            :title="article.favored ? '取消收藏' : '收藏'"
            @click="toggle('favorite')"
          >
            <StarFilled v-if="article.favored" />
            <StarOutlined v-else />
            <span>{{ article.favoriteCount || 0 }}</span>
          </button>
        </div>

        <section class="comments">
          <div class="cmt-hd">
            <h3>评论 {{ commentTotal }}</h3>
          </div>
          <a-textarea v-model:value="content" :rows="3" placeholder="写下你的想法" />
          <div class="cmt-ft">
            <a-button type="primary" :loading="sending" @click="send">发布评论</a-button>
          </div>

          <div class="cmt-list">
            <BlogCommentItem
              v-for="c in comments"
              :key="c.id"
              :item="c"
              :depth="0"
              :active-reply-id="replyTo?.id"
              :sending="replySending"
              @reply="setReplyTarget"
              @cancel="clearReplyTarget"
              @submit="sendReply"
            />
            <div v-if="!comments.length" class="empty">暂无评论，来抢沙发吧</div>
          </div>
        </section>
      </div>
    </a-spin>
  </div>
</template>

<style scoped lang="scss">
.box { padding: 24px 28px 36px; }
.cover {
  width: 100%;
  max-height: 320px;
  object-fit: cover;
  border-radius: 12px;
  margin-bottom: 16px;
}
h1 { margin: 10px 0; }
.meta { color: #9ca3af; margin-bottom: 20px; }
.ops {
  display: flex;
  gap: 10px;
  margin: 24px 0 8px;
}
.icon-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 40px;
  padding: 0 14px;
  border: 1px solid #e8eef5;
  border-radius: 999px;
  background: #fff;
  color: #64748b;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  :deep(.anticon) { font-size: 18px; }
  &:hover {
    border-color: #93c5fd;
    color: #1677ff;
  }
  &.on {
    border-color: #bfdbfe;
    background: #eff6ff;
    color: #1677ff;
  }
}
.comments {
  margin-top: 20px;
  padding-top: 8px;
  border-top: 1px solid #f1f5f9;
}
.cmt-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
  h3 { margin: 0; font-size: 18px; }
}
.cmt-ft {
  display: flex;
  justify-content: flex-end;
  margin: 12px 0 20px;
}
.cmt-list { margin-top: 4px; }
.empty {
  padding: 28px 0;
  text-align: center;
  color: #94a3b8;
  font-size: 14px;
}
</style>
