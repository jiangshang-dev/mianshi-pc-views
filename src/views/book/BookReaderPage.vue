<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { LeftOutlined, RightOutlined, CloseOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { PageFlip } from 'page-flip'
import type { SizeType } from 'page-flip'
import * as pdfjsLib from 'pdfjs-dist'
import { bookApi } from '@/api'
import { pdfReadableUrl } from '@/utils/format'
import { useUserStore } from '@/stores/user'
import type { BookItem } from '@/types/home'

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString()

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const bookId = computed(() => String(route.params.id || ''))
const loading = ref(true)
const progress = ref(0)
const hint = ref('正在打开图书...')
const title = ref('图书阅读')
const pageIndex = ref(0)
const pageCount = ref(0)
const pageImages = ref<string[]>([])
const bookHost = ref<HTMLElement | null>(null)
const flipReady = ref(false)

const pageFlip = shallowRef<InstanceType<typeof PageFlip> | null>(null)
let saveTimer: number | undefined
let destroyed = false

const pageLabel = computed(() => {
  if (!pageCount.value) return ''
  return `${pageIndex.value + 1} / ${pageCount.value}`
})

function goBack() {
  if (window.history.length > 1) router.back()
  else router.push('/book')
}

function persist(force = false) {
  if (!userStore.loggedIn || !bookId.value || pageCount.value <= 0) return
  const run = () => {
    void bookApi.saveProgress(bookId.value, pageIndex.value, pageCount.value).catch(() => undefined)
  }
  if (force) {
    run()
    return
  }
  window.clearTimeout(saveTimer)
  saveTimer = window.setTimeout(run, 800)
}

async function fetchPdfData(url: string) {
  const resp = await fetch(url)
  if (!resp.ok) {
    throw new Error(`PDF 下载失败 (${resp.status})`)
  }
  return new Uint8Array(await resp.arrayBuffer())
}

async function renderPdfPages(url: string) {
  hint.value = '正在下载 PDF...'
  const data = await fetchPdfData(url)
  if (destroyed) return []
  const loadingTask = pdfjsLib.getDocument({ data })
  const pdf = await loadingTask.promise
  if (destroyed) return []
  pageCount.value = pdf.numPages
  const images: string[] = []
  // 提高渲染分辨率，阅读时更清晰
  const maxW = 1600
  const dpr = Math.min(2.5, typeof window !== 'undefined' ? window.devicePixelRatio || 1.5 : 2)

  for (let i = 1; i <= pdf.numPages; i++) {
    if (destroyed) break
    const page = await pdf.getPage(i)
    const base = page.getViewport({ scale: 1 })
    const scale = Math.min(2.75, (maxW * dpr) / base.width)
    const viewport = page.getViewport({ scale })
    const canvas = document.createElement('canvas')
    canvas.width = Math.floor(viewport.width)
    canvas.height = Math.floor(viewport.height)
    const ctx = canvas.getContext('2d')
    if (!ctx) continue
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    await page.render({ canvas, canvasContext: ctx, viewport }).promise
    images.push(canvas.toDataURL('image/jpeg', 0.92))
    progress.value = Math.round((i / pdf.numPages) * 100)
    hint.value = `正在渲染页面 ${i}/${pdf.numPages}`
  }
  return images
}

function destroyFlip() {
  try {
    pageFlip.value?.destroy()
  } catch {
    /* ignore */
  }
  pageFlip.value = null
  flipReady.value = false
}

function initFlip(startPage: number) {
  destroyFlip()
  if (!bookHost.value || !pageImages.value.length) return

  const host = bookHost.value
  const availW = Math.max(720, Math.min(window.innerWidth - 24, host.clientWidth || window.innerWidth - 24))
  const availH = Math.max(520, window.innerHeight - 64 - 40)
  let pageW = Math.floor(availW / 2)
  let pageH = Math.floor(pageW * 1.414)
  if (pageH > availH) {
    pageH = Math.floor(availH)
    pageW = Math.floor(pageH / 1.414)
  }

  const flip = new PageFlip(host, {
    width: pageW,
    height: pageH,
    size: 'fixed' as SizeType,
    minWidth: 360,
    maxWidth: 820,
    minHeight: 480,
    maxHeight: Math.max(980, availH),
    drawShadow: true,
    flippingTime: 900,
    usePortrait: true,
    startPage: Math.max(0, Math.min(startPage, pageImages.value.length - 1)),
    autoSize: true,
    maxShadowOpacity: 0.45,
    showCover: true,
    mobileScrollSupport: false,
    clickEventForward: true,
    useMouseEvents: true,
    swipeDistance: 30,
    showPageCorners: true,
    disableFlipByClick: false,
  })

  flip.loadFromImages(pageImages.value)
  flip.on('flip', (e) => {
    pageIndex.value = Number(e.data) || 0
    persist(false)
  })
  flip.on('changeState', () => {
    pageIndex.value = flip.getCurrentPageIndex()
  })

  pageFlip.value = flip
  pageIndex.value = flip.getCurrentPageIndex()
  flipReady.value = true
}

function prevPage() {
  pageFlip.value?.flipPrev()
}

function nextPage() {
  pageFlip.value?.flipNext()
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowLeft') prevPage()
  if (e.key === 'ArrowRight') nextPage()
  if (e.key === 'Escape') goBack()
}

async function openBook() {
  loading.value = true
  flipReady.value = false
  progress.value = 0
  hint.value = '正在获取图书信息...'
  destroyFlip()
  pageImages.value = []

  try {
    const detail: BookItem = await bookApi.detail(bookId.value)
    title.value = detail.title || '图书阅读'
    const url = pdfReadableUrl(detail.fileUrl)
    if (!url) throw new Error('该书暂无可读文件')

    hint.value = '正在加载 PDF...'
    const images = await renderPdfPages(url)
    if (!images.length) throw new Error('PDF 解析失败')
    pageImages.value = images

    const start = Math.max(0, Math.min(detail.lastPage ?? 0, images.length - 1))
    await nextTick()
    initFlip(start)
    persist(false)
  } catch (e) {
    hint.value = (e as Error).message || '打开失败'
    message.error(hint.value)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
  void openBook()
  window.addEventListener('resize', onResize)
})

let resizeTimer: number | undefined
function onResize() {
  if (!pageImages.value.length || loading.value) return
  window.clearTimeout(resizeTimer)
  resizeTimer = window.setTimeout(() => {
    const cur = pageFlip.value?.getCurrentPageIndex() ?? pageIndex.value
    initFlip(cur)
  }, 250)
}

onBeforeUnmount(() => {
  destroyed = true
  persist(true)
  destroyFlip()
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('resize', onResize)
  window.clearTimeout(saveTimer)
  window.clearTimeout(resizeTimer)
})
</script>

<template>
  <div class="reader">
    <header class="bar">
      <button type="button" class="icon-btn" @click="goBack">
        <CloseOutlined />
        <span>退出</span>
      </button>
      <div class="mid">
        <h1>{{ title }}</h1>
        <p v-if="pageLabel">{{ pageLabel }}</p>
      </div>
      <div class="ops">
        <button type="button" class="icon-btn" :disabled="!flipReady" @click="prevPage">
          <LeftOutlined />
          上一页
        </button>
        <button type="button" class="icon-btn" :disabled="!flipReady" @click="nextPage">
          下一页
          <RightOutlined />
        </button>
      </div>
    </header>

    <div class="stage">
      <div v-if="loading" class="loading">
        <a-spin size="large" />
        <p>{{ hint }}</p>
        <div class="bar-track">
          <i :style="{ width: `${progress}%` }" />
        </div>
      </div>

      <div v-show="!loading && flipReady" class="book-wrap">
        <div ref="bookHost" class="flip-book" />
        <p class="tip">拖拽书角 / 点击左右 / ← → 键翻页</p>
      </div>

      <div v-if="!loading && !flipReady" class="empty">
        <p>{{ hint || '暂无法打开该图书' }}</p>
        <button type="button" @click="goBack">返回书库</button>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.reader {
  position: fixed;
  inset: 0;
  z-index: 300;
  background: radial-gradient(circle at top, #dff0ff 0%, #eef5ff 40%, #d9e8f8 100%);
  display: flex;
  flex-direction: column;
}
.bar {
  height: 64px;
  padding: 0 20px;
  display: grid;
  grid-template-columns: 1fr 1.4fr 1fr;
  align-items: center;
  gap: 12px;
  background: rgba(255, 255, 255, 0.82);
  border-bottom: 1px solid #e8eef5;
  backdrop-filter: blur(10px);
}
.mid {
  text-align: center;
  min-width: 0;
  h1 {
    margin: 0;
    font-size: 16px;
    color: #0f172a;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  p {
    margin: 2px 0 0;
    font-size: 12px;
    color: #64748b;
  }
}
.ops {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
.icon-btn {
  height: 36px;
  padding: 0 12px;
  border: 1px solid #dce6f2;
  border-radius: 10px;
  background: #fff;
  color: #334155;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  font-size: 13px;
  &:hover:not(:disabled) {
    border-color: #1677ff;
    color: #1677ff;
  }
  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
}
.stage {
  flex: 1;
  min-height: 0;
  display: grid;
  place-items: center;
  padding: 8px 12px 12px;
}
.loading,
.empty {
  text-align: center;
  color: #64748b;
  p {
    margin: 14px 0 0;
  }
}
.bar-track {
  width: 240px;
  height: 6px;
  margin: 16px auto 0;
  border-radius: 999px;
  background: #dbeafe;
  overflow: hidden;
  i {
    display: block;
    height: 100%;
    background: linear-gradient(90deg, #1677ff, #60a5fa);
    border-radius: inherit;
  }
}
.empty button {
  margin-top: 16px;
  height: 40px;
  padding: 0 18px;
  border: 0;
  border-radius: 10px;
  background: #1677ff;
  color: #fff;
  cursor: pointer;
}
.book-wrap {
  width: min(1560px, 100%);
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
.flip-book {
  width: 100%;
  max-width: 1560px;
  margin: 0 auto;
  box-shadow: 0 18px 50px rgba(15, 23, 42, 0.18);
  border-radius: 4px;
}
.tip {
  margin: 10px 0 0;
  font-size: 12px;
  color: #94a3b8;
}
:deep(.stf__item) {
  background: #fff;
}
:deep(.stf__parent) {
  margin: 0 auto;
}
:deep(.stf__block) {
  box-shadow: 0 10px 40px rgba(15, 23, 42, 0.16);
}
:deep(.stf__item img),
:deep(.stf__item --img),
:deep(.stf__item canvas) {
  image-rendering: auto;
}
@media (max-width: 900px) {
  .bar {
    grid-template-columns: auto 1fr auto;
  }
  .ops .icon-btn span,
  .icon-btn span {
    display: none;
  }
}
</style>
