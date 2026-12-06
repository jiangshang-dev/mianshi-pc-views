<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message, Modal } from 'ant-design-vue'
import {
  ArrowLeftOutlined,
  DislikeFilled,
  DislikeOutlined,
  EyeOutlined,
  LikeFilled,
  LikeOutlined,
  MessageOutlined,
  StarFilled,
  StarOutlined,
  UserOutlined,
} from '@ant-design/icons-vue'
import { videoApi } from '@/api'
import { countText, fileUrl, fromNow } from '@/utils/format'
import type { VideoComment, VideoItem } from '@/types/models'
import VideoCommentItem from '@/components/video/VideoCommentItem.vue'
import BiliPlayer from '@/components/video/BiliPlayer.vue'

const route = useRoute()
const router = useRouter()
const item = ref<VideoItem | null>(null)
const recs = ref<VideoItem[]>([])
const loading = ref(true)

const comments = ref<VideoComment[]>([])
const commentLoading = ref(false)
const rootDraft = ref('')
const sending = ref(false)
const activeReplyId = ref('')
const playerWide = ref(false)

const accessNames: Record<string, string> = {
  FREE: '免费',
  PLATFORM_VIP: '平台会员',
  SPACE_VIP: '空间会员',
}

const videoId = computed(() => String(route.params.id))
const showVotes = computed(() => (item.value?.showLikeDislike ?? 1) === 1)
const commentTotal = computed(() => item.value?.commentCount || 0)

function duration(sec?: number) {
  if (!sec || sec <= 0) return ''
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

async function loadDetail() {
  loading.value = true
  try {
    item.value = await videoApi.detail(videoId.value)
  } catch {
    item.value = null
  } finally {
    loading.value = false
  }
}

async function loadRecs() {
  try {
    const page = await videoApi.list({ pageNo: 1, pageSize: 12 })
    recs.value = (page.records || []).filter((v) => v.id !== videoId.value).slice(0, 8)
  } catch {
    recs.value = []
  }
}

async function loadComments() {
  commentLoading.value = true
  try {
    comments.value = await videoApi.comments(videoId.value)
  } catch {
    comments.value = []
  } finally {
    commentLoading.value = false
  }
}

async function voteVideo(vote: number) {
  if (!item.value || !showVotes.value) return
  try {
    const res = await videoApi.vote(videoId.value, vote)
    item.value.likeCount = res.likeCount
    item.value.dislikeCount = res.dislikeCount
    item.value.myVote = res.myVote
  } catch (e) {
    message.error((e as Error).message || '操作失败')
  }
}

async function toggleFavorite() {
  if (!item.value) return
  try {
    const res = await videoApi.favorite(videoId.value)
    item.value.favorited = res.on
    item.value.favoriteCount = res.count
    message.success(res.on ? '已收藏' : '已取消收藏')
  } catch (e) {
    message.error((e as Error).message || '操作失败')
  }
}

async function toggleFollow() {
  if (!item.value) return
  try {
    const res = await videoApi.follow(videoId.value)
    item.value.followed = res.on
    item.value.authorFollowerCount = res.followerCount ?? res.count
    message.success(res.on ? '已关注 UP 主' : '已取消关注')
  } catch (e) {
    message.error((e as Error).message || '操作失败')
  }
}

async function postRoot() {
  const text = rootDraft.value.trim()
  if (!text || sending.value) return
  sending.value = true
  try {
    await videoApi.postComment(videoId.value, text)
    rootDraft.value = ''
    if (item.value) item.value.commentCount = (item.value.commentCount || 0) + 1
    await loadComments()
    message.success('评论已发布')
  } catch (e) {
    message.error((e as Error).message || '发布失败')
  } finally {
    sending.value = false
  }
}

function startReply(comment: VideoComment) {
  activeReplyId.value = activeReplyId.value === comment.id ? '' : comment.id
}

async function submitReply(text: string) {
  if (!activeReplyId.value || sending.value) return
  sending.value = true
  try {
    await videoApi.postComment(videoId.value, text, activeReplyId.value)
    activeReplyId.value = ''
    if (item.value) item.value.commentCount = (item.value.commentCount || 0) + 1
    await loadComments()
    message.success('回复已发布')
  } catch (e) {
    message.error((e as Error).message || '回复失败')
  } finally {
    sending.value = false
  }
}

function findComment(list: VideoComment[], id: string): VideoComment | null {
  for (const node of list) {
    if (node.id === id) return node
    const hit = findComment(node.replies || [], id)
    if (hit) return hit
  }
  return null
}

async function voteComment(comment: VideoComment, vote: number) {
  try {
    const res = await videoApi.voteComment(comment.id, vote)
    const target = findComment(comments.value, comment.id)
    if (target) {
      target.likeCount = res.likeCount
      target.dislikeCount = res.dislikeCount
      target.myVote = res.myVote
    }
  } catch (e) {
    message.error((e as Error).message || '操作失败')
  }
}

function removeComment(comment: VideoComment) {
  Modal.confirm({
    title: '删除评论',
    content: '删除后该评论及其下所有回复都无法恢复，确定删除吗？',
    okText: '删除',
    okType: 'danger',
    cancelText: '取消',
    onOk: async () => {
      try {
        await videoApi.deleteComment(comment.id)
        if (item.value) {
          item.value.commentCount = Math.max(0, (item.value.commentCount || 0) - 1)
        }
        await loadComments()
        message.success('已删除')
      } catch (e) {
        message.error((e as Error).message || '删除失败')
      }
    },
  })
}

onMounted(async () => {
  await loadDetail()
  void loadRecs()
  void loadComments()
})
</script>

<template>
  <div class="watch-page">
    <div class="page-wrap body">
      <button type="button" class="back" @click="router.push('/video')">
        <ArrowLeftOutlined /> 视频列表
      </button>

      <div v-if="loading" class="tip">加载中...</div>
      <div v-else-if="!item" class="tip">视频不存在或已下架</div>
      <div v-else class="watch" :class="{ wide: playerWide }">
        <div class="primary">
          <div class="player">
            <BiliPlayer
              v-if="item.videoUrl && item.accessType === 'FREE'"
              :src="fileUrl(item.videoUrl)"
              :poster="fileUrl(item.coverUrl)"
              @wide="playerWide = $event"
            >
              <template #overlay>
                <div class="player-top">
                  <div class="pt-avatar">
                    <img v-if="item.avatar" :src="fileUrl(item.avatar)" alt="" />
                    <span v-else>{{ (item.nickname || '码').slice(0, 1) }}</span>
                  </div>
                  <button
                    type="button"
                    class="follow-btn"
                    :class="{ on: item.followed }"
                    @click.stop="toggleFollow"
                  >
                    {{ item.followed ? '已关注' : '+ 关注' }}
                  </button>
                </div>
              </template>
            </BiliPlayer>
            <div v-else class="locked">
              <img v-if="item.coverUrl" :src="fileUrl(item.coverUrl)" :alt="item.title" />
              <div class="mask">
                <strong>{{ item.accessType === 'FREE' ? '视频播放地址暂未配置' : `该视频需要${accessNames[item.accessType || ''] || '会员'}` }}</strong>
                <span>开通对应会员后即可观看完整视频</span>
              </div>
            </div>
          </div>

          <h1 class="title">{{ item.title }}</h1>

          <div class="action-bar">
            <div class="channel">
              <div class="ch-avatar">
                <img v-if="item.avatar" :src="fileUrl(item.avatar)" alt="" />
                <span v-else>{{ (item.nickname || '码').slice(0, 1) }}</span>
              </div>
              <div class="ch-meta">
                <b>{{ item.nickname || '码上 Offer' }}</b>
                <span>{{ countText(item.authorFollowerCount || 0) }} 粉丝</span>
              </div>
            </div>

            <div class="actions">
              <div v-if="showVotes" class="vote-group">
                <button
                  type="button"
                  class="vote"
                  :class="{ on: item.myVote === 1 }"
                  @click="voteVideo(1)"
                >
                  <LikeFilled v-if="item.myVote === 1" />
                  <LikeOutlined v-else />
                  <span>{{ countText(item.likeCount || 0) }}</span>
                </button>
                <i class="divider" />
                <button
                  type="button"
                  class="vote"
                  :class="{ on: item.myVote === -1 }"
                  @click="voteVideo(-1)"
                >
                  <DislikeFilled v-if="item.myVote === -1" />
                  <DislikeOutlined v-else />
                  <span>{{ countText(item.dislikeCount || 0) }}</span>
                </button>
              </div>
              <span v-else class="vote-hidden">UP 主已关闭点赞点踩</span>
              <button
                type="button"
                class="fav-btn"
                :class="{ on: item.favorited }"
                :title="item.favorited ? '取消收藏' : '收藏'"
                @click="toggleFavorite"
              >
                <StarFilled v-if="item.favorited" />
                <StarOutlined v-else />
                <span>{{ countText(item.favoriteCount || 0) }}</span>
              </button>
            </div>
          </div>

          <div class="desc">
            <div class="desc-meta">
              <span><EyeOutlined /> {{ countText(item.viewCount || 0) }} 次播放</span>
              <span>{{ fromNow(item.publishTime || '') }}</span>
              <span>{{ accessNames[item.accessType || 'FREE'] || '免费' }}</span>
            </div>
            <p v-if="item.summary">{{ item.summary }}</p>
            <p v-else class="muted">暂无简介</p>
            <div v-if="item.tags?.length" class="tag-row">
              <span v-for="tag in item.tags" :key="tag" class="tag">{{ tag }}</span>
            </div>
          </div>

          <section class="comments">
            <h2>
              <MessageOutlined /> 评论 {{ countText(commentTotal) }}
            </h2>

            <div class="editor">
              <div class="ed-avatar"><UserOutlined /></div>
              <div class="ed-body">
                <a-textarea
                  v-model:value="rootDraft"
                  :rows="2"
                  :maxlength="500"
                  placeholder="发一条友善的评论"
                  @pressEnter.ctrl="postRoot"
                />
                <div class="ed-ft">
                  <span>Ctrl + Enter 快速发布</span>
                  <a-button type="primary" shape="round" :loading="sending" @click="postRoot">
                    发布
                  </a-button>
                </div>
              </div>
            </div>

            <div v-if="commentLoading" class="c-tip">评论加载中...</div>
            <div v-else-if="!comments.length" class="c-empty">还没有评论，来抢沙发吧～</div>
            <div v-else class="c-list">
              <VideoCommentItem
                v-for="comment in comments"
                :key="comment.id"
                :item="comment"
                :depth="0"
                :active-reply-id="activeReplyId"
                :sending="sending"
                @reply="startReply"
                @cancel="activeReplyId = ''"
                @submit="submitReply"
                @vote="voteComment"
                @remove="removeComment"
              />
            </div>
          </section>
        </div>

        <aside class="side">
          <h3>接下来播放</h3>
          <article
            v-for="rec in recs"
            :key="rec.id"
            class="rec"
            @click="router.push(`/video/${rec.id}`)"
          >
            <div class="rec-cover">
              <img v-if="rec.coverUrl" :src="fileUrl(rec.coverUrl)" :alt="rec.title" />
              <span v-else class="rec-fallback">码上 Offer</span>
              <span v-if="duration(rec.durationSec)" class="rec-dur">{{ duration(rec.durationSec) }}</span>
            </div>
            <div class="rec-info">
              <b>{{ rec.title }}</b>
              <span>{{ rec.nickname || '码上 Offer' }}</span>
              <span>{{ countText(rec.viewCount || 0) }} 次播放 · {{ fromNow(rec.publishTime || '') }}</span>
            </div>
          </article>
          <div v-if="!recs.length" class="rec-empty">暂无更多推荐</div>
        </aside>
      </div>
    </div>
  </div>
</template>

<style scoped>
.watch-page { background: #f9fafb; min-height: 70vh; }
.body { padding: 16px 0 56px; }
.back {
  border: 0;
  background: transparent;
  color: #5a6b82;
  font-size: 13px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 12px;
}
.back:hover { color: #1e80ff; }
.watch {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 26px;
  align-items: start;
}
.primary { min-width: 0; }
.player {
  background: #000;
  border-radius: 12px;
  overflow: hidden;
  aspect-ratio: 16 / 9;
}
.player video { width: 100%; height: 100%; object-fit: contain; background: #000; }
.player-top {
  position: absolute;
  top: 12px;
  left: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 10px 4px 4px;
  border-radius: 20px;
  background: rgba(0, 0, 0, 0.45);
  z-index: 2;
}
.pt-avatar {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  overflow: hidden;
  background: #dbeafe;
  color: #1e80ff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
}
.pt-avatar img { width: 100%; height: 100%; object-fit: cover; }
.follow-btn {
  border: 0;
  height: 24px;
  padding: 0 10px;
  border-radius: 12px;
  background: #1e80ff;
  color: #fff;
  font-size: 12px;
  cursor: pointer;
}
.follow-btn.on { background: rgba(255, 255, 255, 0.2); color: #dbe1e8; }
.watch.wide { grid-template-columns: minmax(0, 1fr); }
.watch.wide .side { display: none; }
.locked { position: relative; width: 100%; height: 100%; }
.locked img { width: 100%; height: 100%; object-fit: cover; opacity: 0.55; }
.mask {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #fff;
  background: rgba(0, 0, 0, 0.35);
  text-align: center;
}
.mask strong { font-size: 18px; }
.mask span { font-size: 13px; opacity: 0.85; }
.title { margin: 14px 0 0; font-size: 20px; font-weight: 700; color: #0f172a; line-height: 1.45; }
.action-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-top: 14px;
}
.channel { display: flex; align-items: center; gap: 10px; min-width: 0; }
.ch-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  overflow: hidden;
  background: linear-gradient(145deg, #dbeafe, #eff6ff);
  color: #1e80ff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  flex-shrink: 0;
}
.ch-avatar img { width: 100%; height: 100%; object-fit: cover; }
.ch-meta { display: flex; flex-direction: column; min-width: 0; }
.ch-meta b { font-size: 14px; color: #0f172a; }
.ch-meta span { font-size: 12px; color: #94a3b8; }
.actions { display: flex; align-items: center; gap: 10px; }
.vote-group {
  display: inline-flex;
  align-items: center;
  background: #f1f3f5;
  border-radius: 20px;
  padding: 0 4px;
  height: 36px;
}
.vote {
  border: 0;
  background: transparent;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  border-radius: 16px;
  color: #4a5568;
  font-size: 13px;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
.vote:hover { background: #e6e9ed; }
.vote.on { color: #1e80ff; font-weight: 600; }
.vote-group .divider {
  width: 1px;
  height: 18px;
  background: #d6dbe1;
}
.vote-hidden { font-size: 12px; color: #94a3b8; }
.fav-btn {
  height: 36px;
  padding: 0 16px;
  border: 1px solid #e3e8ef;
  border-radius: 20px;
  background: #fff;
  color: #4a5568;
  font-size: 13px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease;
}
.fav-btn:hover { border-color: #1e80ff; color: #1e80ff; }
.fav-btn.on { border-color: #ffb400; color: #f5a623; background: #fffbf0; }
.desc {
  margin-top: 14px;
  background: #f1f3f5;
  border-radius: 10px;
  padding: 14px 16px;
  font-size: 13px;
  color: #334155;
}
.desc-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  font-weight: 600;
  color: #0f172a;
  margin-bottom: 8px;
}
.desc-meta span { display: inline-flex; align-items: center; gap: 4px; }
.desc p { margin: 0; line-height: 1.7; white-space: pre-wrap; }
.desc p.muted { color: #94a3b8; }
.tag-row { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
.tag-row .tag {
  padding: 2px 10px;
  border-radius: 12px;
  background: #fff;
  border: 1px solid #e3e8ef;
  color: #5a6b82;
  font-size: 12px;
}
.comments { margin-top: 28px; }
.comments h2 {
  margin: 0 0 14px;
  font-size: 17px;
  color: #0f172a;
  display: flex;
  align-items: center;
  gap: 6px;
}
.editor { display: flex; gap: 12px; }
.ed-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #eef2f7;
  color: #94a3b8;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.ed-body { flex: 1; min-width: 0; }
.ed-ft {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 8px;
  font-size: 12px;
  color: #b0bccd;
}
.c-tip, .c-empty { padding: 32px 0; text-align: center; color: #94a3b8; font-size: 13px; }
.c-list { margin-top: 8px; }
.side {
  position: sticky;
  top: 16px;
  background: #fff;
  border: 1px solid #eef2f7;
  border-radius: 12px;
  padding: 14px;
}
.side h3 { margin: 0 0 10px; font-size: 14px; color: #0f172a; }
.rec { display: flex; gap: 10px; padding: 6px 0; cursor: pointer; border-radius: 8px; }
.rec:hover .rec-info b { color: #1e80ff; }
.rec-cover {
  position: relative;
  width: 150px;
  aspect-ratio: 16 / 9;
  border-radius: 8px;
  overflow: hidden;
  background: linear-gradient(145deg, #dbeafe, #eff6ff);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.rec-cover img { width: 100%; height: 100%; object-fit: cover; }
.rec-fallback { font-size: 11px; color: #1e80ff; font-weight: 700; }
.rec-dur {
  position: absolute;
  right: 4px;
  bottom: 4px;
  background: rgba(0, 0, 0, 0.7);
  color: #fff;
  font-size: 11px;
  border-radius: 3px;
  padding: 0 4px;
}
.rec-info { min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.rec-info b {
  font-size: 13px;
  font-weight: 600;
  color: #1f2d3d;
  line-height: 1.4;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.rec-info span { font-size: 12px; color: #94a3b8; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rec-empty { padding: 20px 0; text-align: center; color: #b0bccd; font-size: 12px; }
.tip {
  padding: 80px 0;
  text-align: center;
  color: #94a3b8;
  background: #fff;
  border-radius: 8px;
}
@media (max-width: 1100px) {
  .watch { grid-template-columns: minmax(0, 1fr); }
  .side { position: static; }
}
</style>
