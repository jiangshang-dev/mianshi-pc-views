<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { VideoCameraOutlined, PlusOutlined } from '@ant-design/icons-vue'
import { videoApi } from '@/api'
import { countText, fileUrl, fromNow } from '@/utils/format'
import type { VideoItem } from '@/types/models'

const router = useRouter()
const items = ref<VideoItem[]>([])
const loading = ref(true)
const sort = ref<'recommend' | 'hot'>('recommend')
const pageNo = ref(1)
const hasMore = ref(true)

async function load(reset = false) {
  loading.value = true
  try {
    if (reset) {
      pageNo.value = 1
      items.value = []
    }
    const page = await videoApi.list({
      pageNo: pageNo.value,
      pageSize: 20,
      sort: sort.value === 'hot' ? 'hot' : undefined,
    })
    items.value = reset ? page.records || [] : [...items.value, ...(page.records || [])]
    hasMore.value = items.value.length < (page.total || 0)
  } catch {
    if (reset) items.value = []
    hasMore.value = false
  } finally {
    loading.value = false
  }
}

function switchSort(value: 'recommend' | 'hot') {
  if (sort.value === value) return
  sort.value = value
  void load(true)
}

function loadMore() {
  if (loading.value || !hasMore.value) return
  pageNo.value += 1
  void load()
}

function duration(sec?: number) {
  if (!sec || sec <= 0) return ''
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

onMounted(() => load(true))
</script>

<template>
  <div class="video-page">
    <div class="page-wrap body">
      <header class="head">
        <div class="head-text">
          <h1>视频</h1>
          <p>技术分享 · 面试实战 · UP 主投稿</p>
        </div>
        <div class="chips">
          <button type="button" class="chip" :class="{ on: sort === 'recommend' }" @click="switchSort('recommend')">
            推荐
          </button>
          <button type="button" class="chip" :class="{ on: sort === 'hot' }" @click="switchSort('hot')">
            最多播放
          </button>
          <button type="button" class="chip upload-chip" @click="router.push('/video/upload')">
            <PlusOutlined /> 上传视频
          </button>
        </div>
      </header>

      <div v-if="loading && !items.length" class="tip">加载中...</div>
      <div v-else-if="!items.length" class="empty">
        <VideoCameraOutlined />
        <p>视频内容准备中，UP 主投稿即将上线</p>
      </div>
      <template v-else>
        <div class="grid">
          <article v-for="item in items" :key="item.id" class="card" @click="router.push(`/video/${item.id}`)">
            <div class="cover">
              <img v-if="item.coverUrl" :src="fileUrl(item.coverUrl)" :alt="item.title" />
              <span v-else class="fallback">码上 Offer</span>
              <span v-if="item.accessType && item.accessType !== 'FREE'" class="vip">
                {{ item.accessType === 'PLATFORM_VIP' ? '平台会员' : '空间会员' }}
              </span>
              <span v-if="duration(item.durationSec)" class="dur">{{ duration(item.durationSec) }}</span>
            </div>
            <div class="card-body">
              <div class="ch-avatar">
                <img v-if="item.avatar" :src="fileUrl(item.avatar)" alt="" />
                <span v-else>{{ (item.nickname || '码').slice(0, 1) }}</span>
              </div>
              <div class="card-info">
                <h3>{{ item.title }}</h3>
                <span class="up">{{ item.nickname || '码上 Offer' }}</span>
                <span class="sub">
                  {{ countText(item.viewCount || 0) }} 次播放 · {{ fromNow(item.publishTime || '') }}
                </span>
              </div>
            </div>
          </article>
        </div>
        <div class="more-row">
          <a-button v-if="hasMore" :loading="loading" shape="round" @click="loadMore">加载更多</a-button>
          <span v-else>没有更多了</span>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.video-page { background: #f9fafb; min-height: 70vh; }
.body { padding: 24px 0 48px; }
.head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}
.head-text h1 { margin: 0; font-size: 24px; color: #0f172a; font-weight: 700; }
.head-text p { margin: 4px 0 0; font-size: 13px; color: #94a3b8; }
.chips { display: flex; gap: 10px; }
.chip {
  height: 32px;
  padding: 0 14px;
  border: 1px solid #e3e8ef;
  border-radius: 16px;
  background: #fff;
  color: #4a5568;
  font-size: 13px;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}
.chip:hover { background: #f1f3f5; }
.chip.on { background: #1f2d3d; border-color: #1f2d3d; color: #fff; }
.upload-chip { display: inline-flex; align-items: center; gap: 4px; border-color: #1e80ff; color: #1e80ff; background: #f2f8ff; }
.upload-chip:hover { background: #e6f2ff; }
.grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  column-gap: 20px;
  row-gap: 28px;
}
.card { cursor: pointer; min-width: 0; }
.cover {
  position: relative;
  aspect-ratio: 16 / 9;
  border-radius: 12px;
  overflow: hidden;
  background: linear-gradient(145deg, #e2e8f0, #f1f5f9);
  display: grid;
  place-items: center;
}
.cover img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.25s ease; }
.card:hover .cover img { transform: scale(1.03); }
.fallback { color: #64748b; font-weight: 700; font-size: 13px; }
.vip {
  position: absolute;
  top: 8px;
  left: 8px;
  height: 20px;
  padding: 0 6px;
  border-radius: 4px;
  background: rgba(245, 158, 11, 0.95);
  color: #fff;
  font-size: 11px;
  display: inline-flex;
  align-items: center;
}
.dur {
  position: absolute;
  right: 6px;
  bottom: 6px;
  height: 20px;
  padding: 0 5px;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.75);
  color: #fff;
  font-size: 11px;
  display: inline-flex;
  align-items: center;
}
.card-body { display: flex; gap: 10px; margin-top: 10px; }
.ch-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  overflow: hidden;
  background: linear-gradient(145deg, #dbeafe, #eff6ff);
  color: #1e80ff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  flex-shrink: 0;
}
.ch-avatar img { width: 100%; height: 100%; object-fit: cover; }
.card-info { min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.card-info h3 {
  margin: 0;
  font-size: 14px;
  line-height: 1.45;
  font-weight: 600;
  color: #0f172a;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.card:hover h3 { color: #1e80ff; }
.card-info .up { font-size: 12px; color: #64748b; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.card-info .sub { font-size: 12px; color: #94a3b8; }
.more-row { margin-top: 32px; text-align: center; color: #94a3b8; font-size: 13px; }
.tip {
  padding: 80px 0;
  text-align: center;
  color: #94a3b8;
  background: #fff;
  border-radius: 12px;
}
.empty {
  padding: 80px 0;
  text-align: center;
  color: #94a3b8;
  background: #fff;
  border: 1px dashed #e2e8f0;
  border-radius: 12px;
}
.empty :deep(svg) { font-size: 40px; color: #b8cce4; margin-bottom: 10px; }
@media (max-width: 1200px) { .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
@media (max-width: 900px) { .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 640px) { .grid { grid-template-columns: minmax(0, 1fr); } }
</style>
