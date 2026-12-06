<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message, Modal } from 'ant-design-vue'
import { LikeFilled, LikeOutlined } from '@ant-design/icons-vue'
import MarkdownView from '@/components/MarkdownView.vue'
import PanLinkList from '@/components/common/PanLinkList.vue'
import ForumReplyBlock from '@/components/forum/ForumReplyBlock.vue'
import ContentReportModal from '@/components/forum/ContentReportModal.vue'
import { forumApi } from '@/api'
import { useUserStore } from '@/stores/user'
import { fileUrl, fromNow } from '@/utils/format'
import { FORUM_PREVIEW_CHILD, forumIpLabel, forumThreads } from '@/utils/forumUi'
import type { ForumPost, ForumReply, ForumReplyThread } from '@/types/models'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const post = ref<ForumPost | null>(null)
const reply = ref('')
const replyTo = ref<ForumReply | null>(null)
const sending = ref(false)
const expandedThreads = ref<string[]>([])
const reportOpen = ref(false)
const reportTarget = ref({ type: '', id: '', title: '' })
const id = String(route.params.id)

const threads = computed(() => forumThreads(post.value?.replies || [], true))

const postMeta = computed(() => {
  if (!post.value) return ''
  const parts = [post.value.nickname, fromNow(post.value.createTime) || post.value.createTime]
  const ip = forumIpLabel(post.value.ipAddress)
  if (ip) parts.push(ip)
  return parts.filter(Boolean).join(' · ')
})

const placeholder = computed(() =>
  replyTo.value ? `回复 @${replyTo.value.nickname || '用户'}` : '写下你的回复…',
)

function ensureLogin() {
  if (userStore.loggedIn) return true
  router.push({ path: '/login', query: { redirect: route.fullPath } })
  return false
}

async function load() {
  post.value = await forumApi.detail(id)
}

function patchReply(replyId: string, patch: Partial<ForumReply>) {
  if (!post.value?.replies) return
  post.value.replies = post.value.replies.map((item) =>
    item.id === replyId ? { ...item, ...patch } : item,
  )
}

async function likePost() {
  if (!ensureLogin()) return
  try {
    const r = await forumApi.like('post', id)
    if (post.value) {
      post.value.liked = r.on
      post.value.likeCount = r.count
    }
  } catch (e) {
    message.error((e as Error).message)
  }
}

async function likeReply(item: ForumReply) {
  if (!ensureLogin() || !item.id) return
  try {
    const r = await forumApi.like('reply', item.id)
    patchReply(item.id, { liked: r.on, likeCount: r.count })
  } catch (e) {
    message.error((e as Error).message)
  }
}

function setReplyTarget(item: ForumReply | null) {
  replyTo.value = item
}

function clearReplyTarget() {
  replyTo.value = null
}

function isExpanded(thread: ForumReplyThread) {
  return expandedThreads.value.includes(String(thread.root.id || ''))
}

function visibleChildren(thread: ForumReplyThread) {
  if (isExpanded(thread) || thread.children.length <= FORUM_PREVIEW_CHILD) return thread.children
  return thread.children.slice(0, FORUM_PREVIEW_CHILD)
}

function expandThread(thread: ForumReplyThread) {
  const rid = String(thread.root.id || '')
  if (!rid || expandedThreads.value.includes(rid)) return
  expandedThreads.value = [...expandedThreads.value, rid]
}

async function send() {
  if (!ensureLogin()) return
  const text = reply.value.trim()
  if (!text || sending.value) return
  sending.value = true
  try {
    const row = await forumApi.reply({
      postId: id,
      content: text,
      parentId: replyTo.value?.id || '',
    })
    reply.value = ''
    clearReplyTarget()
    if (row.rejectHint) message.info(row.rejectHint)
    await load()
  } catch (e) {
    message.error((e as Error).message)
  } finally {
    sending.value = false
  }
}

function openReport(type: string, targetId: string, title: string) {
  if (!ensureLogin()) return
  reportTarget.value = { type, id: targetId, title }
  reportOpen.value = true
}

function reportPost() {
  if (!post.value) return
  openReport('FORUM_POST', post.value.id, post.value.title || post.value.content || '帖子')
}

function reportReply(item: ForumReply) {
  openReport('FORUM_REPLY', item.id, item.content || '跟帖')
}

function deleteReply(item: ForumReply) {
  Modal.confirm({
    title: '删除回复',
    content: '确定删除这条回复吗？',
    okText: '删除',
    okType: 'danger',
    cancelText: '取消',
    async onOk() {
      try {
        await forumApi.deleteReply(item.id)
        message.success('已删除')
        if (replyTo.value?.id === item.id) clearReplyTarget()
        await load()
      } catch (e) {
        message.error((e as Error).message || '删除失败')
        throw e
      }
    },
  })
}

onMounted(load)
</script>

<template>
  <div class="page-wrap">
    <div v-if="post" class="ms-card box">
      <div class="top">
        <a-tag v-if="post.categoryName">{{ post.categoryName }}</a-tag>
        <button v-if="!post.mine" type="button" class="report-btn" @click="reportPost">举报</button>
      </div>

      <p v-if="post.pending || post.rejected" class="hint">
        {{ post.rejectHint || (post.pending ? '审核中，仅自己可见' : '未通过审核') }}
      </p>

      <h1>{{ post.title }}</h1>
      <div class="meta">
        <a-avatar :size="28" :src="fileUrl(post.avatar)">{{ (post.nickname || '?').slice(0, 1) }}</a-avatar>
        <span>{{ postMeta }}</span>
      </div>

      <MarkdownView :content="post.content || ''" />
      <PanLinkList :links="post.panLinks || []" />

      <div v-if="post.images?.length" class="imgs" :class="`imgs-${Math.min(post.images.length, 3)}`">
        <a-image
          v-for="(url, idx) in post.images"
          :key="`${url}-${idx}`"
          :src="fileUrl(url)"
          :alt="`图片${idx + 1}`"
        />
      </div>

      <div class="post-ops">
        <button type="button" class="like" :class="{ on: post.liked }" @click="likePost">
          <LikeFilled v-if="post.liked" />
          <LikeOutlined v-else />
          <span>{{ post.likeCount || 0 }}</span>
        </button>
        <span class="stat">回复 {{ post.replyCount || 0 }}</span>
      </div>

      <section class="composer">
        <div class="composer-hd">
          <h3>回复</h3>
          <button v-if="replyTo" type="button" class="clear" @click="clearReplyTarget">
            取消回复 @{{ replyTo.nickname || '用户' }}
          </button>
        </div>
        <a-textarea v-model:value="reply" :rows="3" :placeholder="placeholder" />
        <div class="composer-ft">
          <a-button class="send-btn" type="primary" :loading="sending" @click="send">发送</a-button>
        </div>
      </section>

      <section class="threads">
        <h3>全部跟帖 <small>{{ threads.length }}</small></h3>
        <div v-if="!threads.length" class="empty">暂无跟帖，来抢沙发吧</div>
        <div v-for="thread in threads" :key="thread.root.id" class="thread">
          <ForumReplyBlock
            :reply="thread.root"
            :floor="thread.floor"
            @reply="setReplyTarget"
            @like="likeReply"
            @delete="deleteReply"
            @report="reportReply"
          />
          <ForumReplyBlock
            v-for="row in visibleChildren(thread)"
            :key="row.reply.id"
            :reply="row.reply"
            compact
            :depth="row.depth"
            @reply="setReplyTarget"
            @like="likeReply"
            @delete="deleteReply"
            @report="reportReply"
          />
          <button
            v-if="thread.children.length > FORUM_PREVIEW_CHILD && !isExpanded(thread)"
            type="button"
            class="more"
            @click="expandThread(thread)"
          >
            查看全部 {{ thread.children.length }} 条回复
          </button>
        </div>
      </section>
    </div>

    <ContentReportModal
      v-model:open="reportOpen"
      :target-type="reportTarget.type"
      :target-id="reportTarget.id"
      :target-title="reportTarget.title"
    />
  </div>
</template>

<style scoped>
.box { padding: 24px 28px 32px; }
.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.report-btn, .clear, .more, .like {
  border: 0;
  background: none;
  padding: 0;
  cursor: pointer;
  font: inherit;
}
.report-btn { color: var(--text-muted); font-size: 13px; }
.hint {
  margin: 12px 0 0;
  padding: 8px 12px;
  border-radius: 8px;
  background: #FFF7ED;
  color: #B45309;
  font-size: 13px;
}
h1 {
  margin: 12px 0 10px;
  font-size: 28px;
  line-height: 1.35;
  font-weight: 700;
}
.meta {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--text-muted);
  margin-bottom: 16px;
  font-size: 13px;
}
.imgs {
  display: grid;
  gap: 10px;
  margin-top: 14px;
}
.imgs-1 { grid-template-columns: minmax(0, 520px); }
.imgs-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); max-width: 720px; }
.imgs-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); max-width: 840px; }
.imgs :deep(.ant-image) {
  width: 100%;
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid var(--border-soft);
  background: #F8FAFC;
}
.imgs :deep(.ant-image-img) {
  width: 100%;
  max-height: 420px;
  object-fit: cover;
  display: block;
}
.post-ops {
  display: flex;
  align-items: center;
  gap: 18px;
  margin: 20px 0 8px;
  padding-top: 16px;
  border-top: 1px solid var(--line);
}
.like {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #9CA3AF;
  font-size: 14px;
}
.like.on { color: #2563EB; }
.stat { color: var(--text-muted); font-size: 13px; }
.composer {
  margin-top: 8px;
  padding: 16px 0 8px;
  border-top: 1px solid var(--line);
}
.composer-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}
.composer-hd h3, .threads h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 650;
}
.composer-hd h3 small, .threads h3 small {
  margin-left: 6px;
  color: var(--text-muted);
  font-weight: 400;
  font-size: 13px;
}
.clear { color: #2563EB; font-size: 13px; }
.composer-ft { display: flex; justify-content: flex-end; margin-top: 12px; }
.composer-ft :deep(.send-btn) {
  min-width: 96px;
  height: 36px;
  padding: 0 20px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
}
.threads { margin-top: 8px; }
.threads h3 { margin-bottom: 4px; }
.empty {
  padding: 24px 0;
  color: var(--text-muted);
  font-size: 13px;
}
.thread {
  padding: 4px 0 8px;
  border-bottom: 1px solid var(--line);
}
.thread:last-child { border-bottom: 0; }
.more {
  margin: 0 0 8px 14px;
  color: #2563EB;
  font-size: 13px;
}
</style>
