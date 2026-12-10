<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import {
  LikeFilled,
  LikeOutlined,
  StarFilled,
  StarOutlined,
} from '@ant-design/icons-vue'
import MarkdownView from '@/components/MarkdownView.vue'
import PanLinkList from '@/components/common/PanLinkList.vue'
import BlogCommentItem from '@/components/blog/BlogCommentItem.vue'
import { blogApi } from '@/api'
import { useUserStore } from '@/stores/user'
import { blogStatusLabel, countText, fileUrl, formatTime } from '@/utils/format'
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
const previewMode = ref(false)
const unlocking = ref(false)
const id = computed(() => String(route.params.id))
const wantPreview = computed(() => String(route.query.preview || '') === '1')

const isOwnerPreview = computed(
  () => previewMode.value && article.value != null && article.value.status !== 1,
)

const isAuthor = computed(() => {
  const uid = userStore.user?.id
  const authorId = article.value?.authorUserId
  return uid != null && authorId != null && String(uid) === String(authorId)
})

const previewTitle = computed(() => {
  const st = article.value?.status
  if (st === 2) return '预览 · 已驳回 · 仅自己可见'
  if (st === 0 || st == null) return '预览 · 审核中 · 仅自己可见'
  return '预览'
})

const previewDesc = computed(() => {
  const st = article.value?.status
  if (st === 2) {
    return `审核未通过${article.value?.rejectReason ? `：${article.value.rejectReason}` : '，可返回编辑后再次提交。'}`
  }
  return '当前为作者预览，内容尚未对外公开，审核通过后会在专栏列表与 App 中展示。'
})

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
  previewMode.value = false
  try {
    if (wantPreview.value) {
      if (!userStore.loggedIn) {
        router.replace({ path: '/login', query: { redirect: route.fullPath } })
        return
      }
      article.value = await blogApi.mineDetail(id.value)
      previewMode.value = article.value.status !== 1
      comments.value = []
    } else {
      article.value = await blogApi.detail(id.value)
      comments.value = await blogApi.comments(id.value).catch(() => [])
      const awarded = article.value?.readPoints ?? 0
      if (awarded > 0) {
        message.success(`阅读奖励 +${awarded} 积分`)
        await userStore.refreshExtras()
      }
    }
  } catch (e) {
    // 公开接口不可见时，尝试作者预览
    if (!wantPreview.value && userStore.loggedIn) {
      try {
        article.value = await blogApi.mineDetail(id.value)
        previewMode.value = true
        comments.value = []
        router.replace({ path: `/blog/${id.value}`, query: { preview: '1' } })
        return
      } catch {
        /* fallthrough */
      }
    }
    message.error((e as Error).message)
    article.value = null
  } finally {
    loading.value = false
  }
}

async function toggle(kind: 'like' | 'favorite') {
  if (isOwnerPreview.value) return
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

function openSpaceMemberPage() {
  const owner = article.value?.authorUserId
  if (!owner) return
  window.open(`/space/${owner}/member`, '_blank', 'noopener')
}

async function unlockArticle() {
  if (!ensureLogin()) return
  unlocking.value = true
  try {
    article.value = await blogApi.unlock(id.value)
    message.success('解锁成功，已展示全文')
  } catch (e) {
    message.error((e as Error).message)
  } finally {
    unlocking.value = false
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

watch(() => [route.params.id, route.query.preview], () => void load(), { immediate: true })
</script>

<template>
  <div class="page-wrap">
    <a-spin :spinning="loading">
      <div v-if="article" class="ms-card box">
        <a-alert
          v-if="isOwnerPreview"
          type="info"
          show-icon
          :message="previewTitle"
          :description="previewDesc"
          style="margin-bottom: 16px"
        >
          <template #action>
            <a-button
              size="small"
              type="primary"
              @click="router.push({ path: '/blog/compose', query: { id: article.id } })"
            >
              去编辑
            </a-button>
          </template>
        </a-alert>

        <a-alert
          v-if="article.spaceVipLocked"
          type="warning"
          show-icon
          message="空间会员专享全文"
          :description="`这是 ${article.authorName || '博主'} 的空间会员专享内容，开通 TA 的空间会员后可阅读完整内容。`"
          style="margin-bottom: 16px"
        >
          <template #action>
            <a-button size="small" type="primary" @click="openSpaceMemberPage">去开通</a-button>
          </template>
        </a-alert>

        <a-alert
          v-else-if="article.vipLocked"
          type="warning"
          show-icon
          message="会员专享全文"
          description="当前为 VIP 专栏，开通会员后可阅读完整内容。"
          style="margin-bottom: 16px"
        >
          <template #action>
            <a-button size="small" type="primary" @click="router.push('/member')">开通会员</a-button>
          </template>
        </a-alert>

        <a-alert
          v-if="article.payLocked"
          type="warning"
          show-icon
          message="付费专栏"
          :description="`本文为付费内容，使用 ${article.payPoints || 0} 积分解锁后可阅读全文。`"
          style="margin-bottom: 16px"
        >
          <template #action>
            <a-button size="small" type="primary" :loading="unlocking" @click="unlockArticle">
              积分解锁
            </a-button>
          </template>
        </a-alert>

        <img v-if="article.coverUrl" class="cover" :src="fileUrl(article.coverUrl)" alt="" />
        <div class="tags">
          <a-tag v-if="article.categoryName">{{ article.categoryName }}</a-tag>
          <a-tag v-if="article.vipOnly" color="gold">VIP</a-tag>
          <a-tag v-if="isOwnerPreview" color="blue">{{ blogStatusLabel(article.status) }}</a-tag>
        </div>
        <h1>{{ article.title }}</h1>
        <div class="meta">
          {{ article.authorName }} · {{ formatTime(article.publishTime) }}
          <template v-if="!isOwnerPreview"> · 阅读 {{ countText(article.viewCount) }}</template>
        </div>
        <MarkdownView :content="article.content" />
        <PanLinkList
          v-if="!isOwnerPreview"
          :links="article.panLinks || []"
          :is-author="isAuthor"
          :owner-user-id="String(article.authorUserId || '')"
        />

        <template v-if="!isOwnerPreview">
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
        </template>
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
.tags { display: flex; flex-wrap: wrap; gap: 6px; }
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
