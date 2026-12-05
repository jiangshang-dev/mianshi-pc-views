<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { LeftOutlined, RightOutlined, CloseOutlined, UnorderedListOutlined } from '@ant-design/icons-vue'
import { message } from 'ant-design-vue'
import { PageFlip } from 'page-flip'
import type { SizeType } from 'page-flip'
import * as pdfjsLib from 'pdfjs-dist'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import { bookApi } from '@/api'
import { bookPdfApiUrl, pdfReadableUrl } from '@/utils/format'
import { ensurePdfWorker } from '@/utils/pdfWorker'
import { useUserStore } from '@/stores/user'
import type { BookItem } from '@/types/home'

interface TocItem {
  title: string
  pageIndex: number
  level: number
}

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
/** 默认单页：字更大更清晰；可切双页 */
const singlePage = ref(true)
/** 显示缩放 */
const zoom = ref(1.2)
const bookHostWidth = ref('100%')
/** destroy() 会删掉宿主节点，用 key 强制重建 */
const flipHostKey = ref(0)
const tocOpen = ref(false)
const toc = ref<TocItem[]>([])
const tocFromOutline = ref(false)
const jumpPageInput = ref('')

const pageFlip = shallowRef<InstanceType<typeof PageFlip> | null>(null)
let saveTimer: number | undefined
let destroyed = false
let remounting = false
/** 缓存 PDF 二进制，切换单双页/缩放时无需重新下载 */
let pdfDataCache: Uint8Array | null = null

const pageLabel = computed(() => {
  if (!pageCount.value) return ''
  return `${pageIndex.value + 1} / ${pageCount.value}`
})

const zoomLabel = computed(() => `${Math.round(zoom.value * 100)}%`)
const hasPages = computed(() => pageImages.value.length > 0)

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
  const buf = new Uint8Array(await resp.arrayBuffer())
  if (buf.length < 5 || buf[0] !== 0x25 || buf[1] !== 0x50 || buf[2] !== 0x44 || buf[3] !== 0x46) {
    const head = new TextDecoder('utf-8', { fatal: false }).decode(buf.slice(0, Math.min(400, buf.length)))
    if (head.trimStart().startsWith('{')) {
      try {
        const j = JSON.parse(new TextDecoder().decode(buf)) as { message?: string }
        throw new Error(j.message || '图书文件接口不可用')
      } catch (e) {
        if (e instanceof SyntaxError) {
          /* fall through */
        } else {
          throw e
        }
      }
    }
    if (/<!doctype|<html/i.test(head)) {
      throw new Error('拿到的是网页而不是 PDF，请检查代理/后端是否已部署')
    }
    throw new Error('Invalid PDF structure.')
  }
  return buf
}

/** 开发优先同源 OSS 代理；再试后端 /file */
function pdfCandidateUrls(detail: BookItem): string[] {
  const list: string[] = []
  const viaOss = pdfReadableUrl(detail.fileUrl)
  if (viaOss) list.push(viaOss)
  const viaApi = bookPdfApiUrl(bookId.value)
  if (viaApi && !list.includes(viaApi)) list.push(viaApi)
  return list
}

async function fetchPdfWithFallback(detail: BookItem) {
  const urls = pdfCandidateUrls(detail)
  if (!urls.length) throw new Error('该书暂无可读文件')
  let last: Error | null = null
  for (const url of urls) {
    try {
      return await fetchPdfData(url)
    } catch (e) {
      last = e as Error
    }
  }
  throw last || new Error('PDF 下载失败')
}

async function resolveOutlinePageIndex(pdf: PDFDocumentProxy, dest: unknown): Promise<number> {
  try {
    let explicit: unknown = dest
    if (typeof dest === 'string') {
      explicit = await pdf.getDestination(dest)
    } else if (Array.isArray(dest) && dest.length === 1 && typeof dest[0] === 'string') {
      explicit = await pdf.getDestination(dest[0])
    }
    if (!Array.isArray(explicit) || !explicit[0]) return 0
    const pageIndex = await pdf.getPageIndex(explicit[0] as never)
    return Math.max(0, Number(pageIndex) || 0)
  } catch {
    return 0
  }
}

async function buildOutlineToc(pdf: PDFDocumentProxy): Promise<TocItem[]> {
  const outline = await pdf.getOutline()
  if (!outline || !outline.length) return []
  const items: TocItem[] = []

  async function walk(nodes: typeof outline, level: number) {
    for (const node of nodes) {
      if (destroyed) return
      const rawTitle = String(node.title || '').replace(/\s+/g, ' ').trim()
      if (rawTitle) {
        let pageIdx = 0
        if (node.dest != null) {
          pageIdx = await resolveOutlinePageIndex(pdf, node.dest)
        } else if (node.url) {
          /* 外链跳过 */
        }
        items.push({ title: rawTitle.slice(0, 80), pageIndex: pageIdx, level })
      }
      if (node.items?.length) {
        await walk(node.items as typeof outline, level + 1)
      }
    }
  }

  await walk(outline, 0)
  return items
}

function buildPageToc(numPages: number): TocItem[] {
  const items: TocItem[] = []
  for (let i = 0; i < numPages; i++) {
    items.push({ title: `第 ${i + 1} 页`, pageIndex: i, level: 0 })
  }
  return items
}

async function renderPdfPages(data: Uint8Array) {
  await ensurePdfWorker()
  const loadingTask = pdfjsLib.getDocument({ data })
  const pdf = await loadingTask.promise
  if (destroyed) return []
  pageCount.value = pdf.numPages

  try {
    const outlineItems = await buildOutlineToc(pdf)
    if (outlineItems.length > 0) {
      toc.value = outlineItems
      tocFromOutline.value = true
    } else {
      toc.value = buildPageToc(pdf.numPages)
      tocFromOutline.value = false
    }
  } catch {
    toc.value = buildPageToc(pdf.numPages)
    tocFromOutline.value = false
  }

  const images: string[] = []
  // 按「单页大图」目标宽度渲染，保证缩放后仍清晰
  const targetCssW = singlePage.value ? 1100 : 900
  const pixelRatio = Math.max(2, Math.min(3, window.devicePixelRatio || 2))

  for (let i = 1; i <= pdf.numPages; i++) {
    if (destroyed) break
    const page = await pdf.getPage(i)
    const base = page.getViewport({ scale: 1 })
    const scale = (targetCssW * pixelRatio) / base.width
    const viewport = page.getViewport({ scale })
    const canvas = document.createElement('canvas')
    canvas.width = Math.floor(viewport.width)
    canvas.height = Math.floor(viewport.height)
    const ctx = canvas.getContext('2d', { alpha: false })
    if (!ctx) continue
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    await page.render({ canvas, canvasContext: ctx, viewport }).promise
    // PNG 文字更锐利；页数多时体积略大可接受
    images.push(canvas.toDataURL('image/png'))
    progress.value = Math.round((i / pdf.numPages) * 100)
    hint.value = `正在渲染页面 ${i}/${pdf.numPages}`
  }
  return images
}

function teardownFlip() {
  // 注意：page-flip.destroy() 会 block.remove()，与 Vue 抢 DOM 会把书弄丢。
  // 卸载时只丢弃实例引用，宿主交给 Vue :key 重建/卸载。
  pageFlip.value = null
  flipReady.value = false
}

function calcPageSize() {
  const availW = Math.max(640, window.innerWidth - 16)
  const availH = Math.max(480, window.innerHeight - 64 - 36)
  const z = zoom.value

  if (singlePage.value) {
    let pageH = Math.floor(availH * 0.98 * z)
    let pageW = Math.floor(pageH / 1.414)
    const maxW = Math.floor(availW * 0.88)
    if (pageW > maxW) {
      pageW = maxW
      pageH = Math.floor(pageW * 1.414)
    }
    return { pageW, pageH, hostW: pageW + 8 }
  }

  let pageW = Math.floor((availW * 0.98 * z) / 2)
  let pageH = Math.floor(pageW * 1.414)
  if (pageH > availH) {
    pageH = Math.floor(availH * 0.98)
    pageW = Math.floor(pageH / 1.414)
  }
  return { pageW, pageH, hostW: pageW * 2 + 8 }
}

function buildFlip(startPage: number) {
  if (!bookHost.value || !pageImages.value.length) return

  const host = bookHost.value
  const { pageW, pageH, hostW } = calcPageSize()
  bookHostWidth.value = `${hostW}px`
  host.style.width = `${hostW}px`
  host.innerHTML = ''

  const flip = new PageFlip(host, {
    width: pageW,
    height: pageH,
    size: 'fixed' as SizeType,
    minWidth: Math.max(280, Math.floor(pageW * 0.85)),
    maxWidth: Math.max(pageW, 900),
    minHeight: Math.max(360, Math.floor(pageH * 0.85)),
    maxHeight: Math.max(pageH, 1200),
    drawShadow: true,
    flippingTime: 800,
    usePortrait: true,
    startPage: Math.max(0, Math.min(startPage, pageImages.value.length - 1)),
    autoSize: false,
    maxShadowOpacity: 0.4,
    showCover: false,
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
  window.setTimeout(() => {
    try {
      pageFlip.value?.update()
    } catch {
      /* ignore */
    }
  }, 40)
}

/** 用 :key 重建宿主后再挂载，避免 destroy() 删掉 Vue 管理的节点 */
async function remountFlip(startPage: number) {
  if (remounting) return
  remounting = true
  const cur = Math.max(0, startPage)
  try {
    pageFlip.value = null
    flipReady.value = false
    flipHostKey.value += 1
    await nextTick()
    if (!bookHost.value) {
      await new Promise<void>((r) => requestAnimationFrame(() => r()))
      await nextTick()
    }
    buildFlip(cur)
  } finally {
    remounting = false
  }
}

function initFlip(startPage: number) {
  if (pageFlip.value) {
    void remountFlip(startPage)
    return
  }
  buildFlip(startPage)
}

function setSinglePage(on: boolean) {
  if (singlePage.value === on || remounting) return
  const cur = pageFlip.value?.getCurrentPageIndex() ?? pageIndex.value
  singlePage.value = on
  void remountFlip(cur)
}

function bumpZoom(delta: number) {
  if (remounting) return
  const next = Math.round((zoom.value + delta) * 10) / 10
  const clamped = Math.min(1.6, Math.max(1, next))
  if (clamped === zoom.value) return
  const cur = pageFlip.value?.getCurrentPageIndex() ?? pageIndex.value
  zoom.value = clamped
  void remountFlip(cur)
}

function prevPage() {
  pageFlip.value?.flipPrev()
}

function nextPage() {
  pageFlip.value?.flipNext()
}

function toggleToc() {
  if (!flipReady.value && !hasPages.value) return
  tocOpen.value = !tocOpen.value
}

function jumpToPage(index: number) {
  if (!pageFlip.value || pageCount.value <= 0) return
  const target = Math.max(0, Math.min(index, pageCount.value - 1))
  try {
    pageFlip.value.turnToPage(target)
  } catch {
    try {
      pageFlip.value.flip(target)
    } catch {
      /* ignore */
    }
  }
  pageIndex.value = target
  persist(false)
  tocOpen.value = false
}

function jumpToc(item: TocItem) {
  jumpToPage(item.pageIndex)
}

function submitJumpPage() {
  const n = Number.parseInt(String(jumpPageInput.value).trim(), 10)
  if (!Number.isFinite(n) || n < 1) {
    message.warning('请输入有效页码')
    return
  }
  jumpToPage(n - 1)
  jumpPageInput.value = ''
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowLeft') prevPage()
  if (e.key === 'ArrowRight') nextPage()
  if (e.key === 'Escape') {
    if (tocOpen.value) {
      tocOpen.value = false
      return
    }
    goBack()
  }
}

async function openBook() {
  loading.value = true
  flipReady.value = false
  progress.value = 0
  hint.value = '正在获取图书信息...'
  teardownFlip()
  pageImages.value = []
  pdfDataCache = null
  toc.value = []
  tocFromOutline.value = false
  tocOpen.value = false

  try {
    const detail: BookItem = await bookApi.detail(bookId.value)
    title.value = detail.title || '图书阅读'

    hint.value = '正在下载 PDF...'
    pdfDataCache = await fetchPdfWithFallback(detail)
    if (destroyed) return
    hint.value = '正在渲染高清页面...'
    const images = await renderPdfPages(pdfDataCache)
    if (!images.length) throw new Error('PDF 解析失败')
    pageImages.value = images

    const start = Math.max(0, Math.min(detail.lastPage ?? 0, images.length - 1))
    flipHostKey.value += 1
    await nextTick()
    buildFlip(start)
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
  if (!pageImages.value.length || loading.value || remounting) return
  window.clearTimeout(resizeTimer)
  resizeTimer = window.setTimeout(() => {
    const cur = pageFlip.value?.getCurrentPageIndex() ?? pageIndex.value
    void remountFlip(cur)
  }, 250)
}

onBeforeUnmount(() => {
  destroyed = true
  persist(true)
  teardownFlip()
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
        <button type="button" class="icon-btn" :class="{ on: tocOpen }" :disabled="!hasPages" @click="toggleToc">
          <UnorderedListOutlined />
          目录
        </button>
        <button type="button" class="icon-btn" :class="{ on: singlePage }" :disabled="!flipReady" @click="setSinglePage(true)">
          单页
        </button>
        <button type="button" class="icon-btn" :class="{ on: !singlePage }" :disabled="!flipReady" @click="setSinglePage(false)">
          双页
        </button>
        <button type="button" class="icon-btn" :disabled="!flipReady || zoom <= 1" @click="bumpZoom(-0.2)">A-</button>
        <button type="button" class="icon-btn zoom-label" disabled>{{ zoomLabel }}</button>
        <button type="button" class="icon-btn" :disabled="!flipReady || zoom >= 1.6" @click="bumpZoom(0.2)">A+</button>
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

    <div class="body">
      <aside v-show="tocOpen" class="toc-panel">
        <div class="toc-hd">
          <strong>目录</strong>
          <span class="toc-meta">{{ tocFromOutline ? '书签大纲' : '按页浏览' }}</span>
          <button type="button" class="toc-close" @click="tocOpen = false">关闭</button>
        </div>
        <form class="toc-jump" @submit.prevent="submitJumpPage">
          <input
            v-model="jumpPageInput"
            type="number"
            min="1"
            :max="pageCount || undefined"
            placeholder="跳转到页码"
          />
          <button type="submit">跳转</button>
        </form>
        <div class="toc-list">
          <button
            v-for="(item, idx) in toc"
            :key="`${idx}-${item.pageIndex}-${item.title}`"
            type="button"
            class="toc-item"
            :class="{ active: pageIndex === item.pageIndex }"
            :style="{ paddingLeft: `${12 + item.level * 14}px` }"
            @click="jumpToc(item)"
          >
            <span class="toc-title">{{ item.title }}</span>
            <span class="toc-page">{{ item.pageIndex + 1 }}</span>
          </button>
          <p v-if="!toc.length" class="toc-empty">暂无目录</p>
        </div>
      </aside>

      <div class="stage">
        <div v-if="loading" class="loading">
          <a-spin size="large" />
          <p>{{ hint }}</p>
          <div class="bar-track">
            <i :style="{ width: `${progress}%` }" />
          </div>
        </div>

        <div v-show="!loading && hasPages" class="book-wrap">
          <div
            :key="flipHostKey"
            ref="bookHost"
            class="flip-book"
            :style="{ width: bookHostWidth }"
          />
          <p class="tip">目录可跳转章节 · 默认单页放大 · 可切换双页 · A+/A- 调节大小 · 拖拽书角 / ← → 翻页</p>
        </div>

        <div v-if="!loading && !hasPages" class="empty">
          <p>{{ hint || '暂无法打开该图书' }}</p>
          <button type="button" @click="goBack">返回书库</button>
        </div>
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
  gap: 6px;
  flex-wrap: wrap;
}
.body {
  flex: 1;
  min-height: 0;
  display: flex;
  overflow: hidden;
}
.toc-panel {
  width: 300px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  background: rgba(255, 255, 255, 0.96);
  border-right: 1px solid #e8eef5;
  box-shadow: 8px 0 24px rgba(15, 23, 42, 0.06);
}
.toc-hd {
  height: 48px;
  padding: 0 12px;
  display: flex;
  align-items: center;
  gap: 8px;
  border-bottom: 1px solid #eef2f7;
  strong {
    font-size: 15px;
    color: #0f172a;
  }
}
.toc-meta {
  font-size: 12px;
  color: #94a3b8;
  margin-right: auto;
}
.toc-close {
  border: 0;
  background: transparent;
  color: #64748b;
  cursor: pointer;
  font-size: 13px;
  &:hover {
    color: #1677ff;
  }
}
.toc-jump {
  display: flex;
  gap: 8px;
  padding: 10px 12px;
  border-bottom: 1px solid #eef2f7;
  input {
    flex: 1;
    height: 34px;
    border: 1px solid #dce6f2;
    border-radius: 8px;
    padding: 0 10px;
    font-size: 13px;
  }
  button {
    height: 34px;
    padding: 0 12px;
    border: 0;
    border-radius: 8px;
    background: #1677ff;
    color: #fff;
    cursor: pointer;
    font-size: 13px;
  }
}
.toc-list {
  flex: 1;
  min-height: 0;
  overflow: auto;
  padding: 8px 0 16px;
}
.toc-item {
  width: 100%;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 12px;
  border: 0;
  background: transparent;
  text-align: left;
  cursor: pointer;
  color: #334155;
  &:hover {
    background: #f1f7ff;
  }
  &.active {
    background: #eaf3ff;
    color: #1677ff;
    .toc-page {
      color: #1677ff;
    }
  }
}
.toc-title {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  line-height: 1.45;
  word-break: break-word;
}
.toc-page {
  flex-shrink: 0;
  font-size: 12px;
  color: #94a3b8;
  margin-top: 1px;
}
.toc-empty {
  margin: 24px 12px;
  text-align: center;
  color: #94a3b8;
  font-size: 13px;
}
.icon-btn {
  height: 36px;
  padding: 0 10px;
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
  &.on {
    border-color: #1677ff;
    background: #eaf3ff;
    color: #1677ff;
    font-weight: 600;
  }
  &:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  &.zoom-label {
    min-width: 52px;
    justify-content: center;
    cursor: default;
    opacity: 1 !important;
    color: #64748b;
  }
}
.stage {
  flex: 1;
  min-width: 0;
  min-height: 0;
  overflow: auto;
  scrollbar-gutter: stable;
  padding: 4px 8px 8px;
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
  width: 100%;
  min-height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding: 4px 0 12px;
  box-sizing: border-box;
}
.flip-book {
  margin: 0 auto;
  box-shadow: 0 18px 50px rgba(15, 23, 42, 0.18);
  border-radius: 4px;
}
.tip {
  margin: 8px 0 0;
  font-size: 12px;
  color: #94a3b8;
}
:deep(.stf__item) {
  background: #fff;
}
:deep(.stf__parent) {
  margin: 0 auto !important;
}
:deep(.stf__block) {
  box-shadow: 0 10px 40px rgba(15, 23, 42, 0.16);
}
:deep(.stf__item img) {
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
  .toc-panel {
    position: absolute;
    left: 0;
    top: 64px;
    bottom: 0;
    z-index: 20;
    width: min(86vw, 320px);
  }
}
</style>
