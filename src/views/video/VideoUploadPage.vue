<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { CloudUploadOutlined, CloseOutlined, PlaySquareOutlined } from '@ant-design/icons-vue'
import { uploadFile, videoApi } from '@/api'
import { uploadVideoInChunks } from '@/api/chunkUpload'
import { fileUrl } from '@/utils/format'

const router = useRouter()
const form = reactive({
  title: '',
  summary: '',
  coverUrl: '',
  accessType: 'FREE',
  showLikeDislike: 1,
})
const tags = ref<string[]>([])
const tagInput = ref('')
const videoInputRef = ref<HTMLInputElement | null>(null)
const coverInputRef = ref<HTMLInputElement | null>(null)

const videoUrl = ref('')
const objectKey = ref('')
const durationSec = ref(0)
const fileName = ref('')
const fileSize = ref(0)
const uploading = ref(false)
const progress = ref(0)
const speed = ref(0)
const errorText = ref('')
const dragging = ref(false)

const coverUploading = ref(false)
const activeCandidate = ref('')
const candidates = ref<{ url: string; blob: Blob }[]>([])
const submitting = ref(false)

const coverPreview = computed(() => fileUrl(form.coverUrl))
const accessOptions = [
  { label: '免费', value: 'FREE' },
  { label: '平台会员', value: 'PLATFORM_VIP' },
  { label: '空间会员', value: 'SPACE_VIP' },
]
const MAX_TAGS = 8

function formatSize(size: number) {
  if (!size) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  let value = size
  let i = 0
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024
    i++
  }
  return `${value.toFixed(i === 0 ? 0 : 1)} ${units[i]}`
}

const speedText = computed(() => (speed.value ? `${formatSize(speed.value)}/s` : ''))
const durationText = computed(() => {
  if (!durationSec.value) return ''
  const m = Math.floor(durationSec.value / 60)
  const s = durationSec.value % 60
  return `${m}分${String(s).padStart(2, '0')}秒`
})

function pickVideo() {
  if (uploading.value) return message.warning('视频正在上传，请稍候')
  videoInputRef.value?.click()
}

function onVideoInput(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (file) void selectVideo(file)
  ;(e.target as HTMLInputElement).value = ''
}

function onDrop(e: DragEvent) {
  dragging.value = false
  const file = e.dataTransfer?.files?.[0]
  if (file) void selectVideo(file)
}

async function selectVideo(file: File) {
  if (!file.type.startsWith('video/')) return message.warning('请选择视频文件')
  errorText.value = ''
  videoUrl.value = ''
  objectKey.value = ''
  fileName.value = file.name
  fileSize.value = file.size
  if (!form.title.trim()) form.title = file.name.replace(/\.[^/.]+$/, '').slice(0, 80)
  uploading.value = true
  progress.value = 0
  void generateCovers(file)
  try {
    const result = await uploadVideoInChunks(file, (p) => {
      progress.value = p.percent
      speed.value = p.speed
    })
    videoUrl.value = result.fileUrl
    objectKey.value = result.objectKey
    progress.value = 100
    message.success('视频上传完成')
  } catch (e) {
    errorText.value = (e as Error).message || '上传失败'
    message.error(errorText.value)
    progress.value = 0
  } finally {
    uploading.value = false
    speed.value = 0
  }
}

function seek(video: HTMLVideoElement, time: number) {
  return new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, 2500)
    video.onseeked = () => {
      clearTimeout(timer)
      resolve()
    }
    video.currentTime = time
  })
}

/** 参考 B 站「系统推荐封面」：本地截帧生成候选封面，不上传原视频之外的任何数据。 */
async function generateCovers(file: File) {
  candidates.value = []
  activeCandidate.value = ''
  const url = URL.createObjectURL(file)
  const video = document.createElement('video')
  video.src = url
  video.muted = true
  video.preload = 'auto'
  try {
    await new Promise<void>((resolve) => {
      video.onloadeddata = () => resolve()
      video.onerror = () => resolve()
      setTimeout(resolve, 8000)
    })
    const duration = video.duration
    if (Number.isFinite(duration) && duration > 0 && video.videoWidth > 0) {
      durationSec.value = Math.round(duration)
      for (const ratio of [0.1, 0.3, 0.5, 0.7]) {
        await seek(video, Math.min(duration * ratio, duration - 0.05))
        const canvas = document.createElement('canvas')
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        canvas.getContext('2d')?.drawImage(video, 0, 0, canvas.width, canvas.height)
        const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.82))
        if (blob) candidates.value.push({ url: URL.createObjectURL(blob), blob })
      }
    }
  } finally {
    URL.revokeObjectURL(url)
    video.removeAttribute('src')
  }
}

async function chooseCandidate(item: { url: string; blob: Blob }) {
  if (coverUploading.value) return
  coverUploading.value = true
  try {
    form.coverUrl = await uploadFile(new File([item.blob], 'cover.jpg', { type: 'image/jpeg' }), 'mianshi/video')
    activeCandidate.value = item.url
    message.success('已设为封面')
  } catch (e) {
    message.error((e as Error).message || '封面上传失败')
  } finally {
    coverUploading.value = false
  }
}

function onCoverInput(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (file) void onCover(file)
  ;(e.target as HTMLInputElement).value = ''
}

async function onCover(file: File) {
  coverUploading.value = true
  try {
    form.coverUrl = await uploadFile(file, 'mianshi/video')
    activeCandidate.value = ''
    message.success('封面上传成功')
  } catch (e) {
    message.error((e as Error).message || '封面上传失败')
  } finally {
    coverUploading.value = false
  }
}

function addTag() {
  const value = tagInput.value.replace(/[,，]/g, '').trim()
  if (!value) return
  if (tags.value.includes(value)) {
    tagInput.value = ''
    return
  }
  if (tags.value.length >= MAX_TAGS) return message.warning(`最多 ${MAX_TAGS} 个标签`)
  tags.value.push(value.slice(0, 20))
  tagInput.value = ''
}

function removeTag(index: number) {
  tags.value.splice(index, 1)
}

function onShowLikeDislikeChange(value: boolean | string | number) {
  form.showLikeDislike = value ? 1 : 0
}

async function submit() {
  if (!form.title.trim()) return message.warning('请填写视频标题')
  if (!videoUrl.value) return message.warning(uploading.value ? '视频还在上传中' : '请先上传视频文件')
  submitting.value = true
  try {
    const result = await videoApi.submit({
      title: form.title.trim(),
      tags: tags.value,
      summary: form.summary.trim(),
      coverUrl: form.coverUrl,
      videoUrl: videoUrl.value,
      objectKey: objectKey.value,
      storageType: 'rustfs',
      durationSec: durationSec.value,
      accessType: form.accessType,
      showLikeDislike: form.showLikeDislike,
    })
    message.success('视频发布成功')
    router.push(`/video/${result.id}`)
  } catch (e) {
    message.error((e as Error).message || '发布失败')
  } finally {
    submitting.value = false
  }
}

onBeforeUnmount(() => {
  candidates.value.forEach((c) => URL.revokeObjectURL(c.url))
})
</script>

<template>
  <div class="page-wrap upload-page">
    <div class="ms-card box">
      <div class="hd">
        <h1>视频投稿</h1>
        <a-button @click="router.push('/video')">返回视频</a-button>
      </div>

      <div class="tips">
        <div class="tip">
          <b>视频大小</b>
          <span>单文件建议 4G 以内，分片上传、断点续传，网络中断可重新选择同一文件续传</span>
        </div>
        <div class="tip">
          <b>视频格式</b>
          <span>推荐上传 MP4 / MOV / WEBM，浏览器可直接播放，转码更快、过审更顺利</span>
        </div>
        <div class="tip">
          <b>视频分辨率</b>
          <span>推荐 1080P、4K，高分辨率更清晰流畅，16:9 画面可获得最佳封面效果</span>
        </div>
      </div>

      <input ref="videoInputRef" type="file" accept="video/*" class="hidden-input" @change="onVideoInput" />
      <input ref="coverInputRef" type="file" accept="image/*" class="hidden-input" @change="onCoverInput" />

      <div
        v-if="!fileName"
        class="dropzone"
        :class="{ dragging }"
        @click="pickVideo"
        @dragover.prevent="dragging = true"
        @dragleave.prevent="dragging = false"
        @drop.prevent="onDrop"
      >
        <CloudUploadOutlined class="drop-icon" />
        <p>点击上传或将视频拖拽到此区域</p>
        <a-button type="primary" class="upload-btn" @click.stop="pickVideo">上传视频</a-button>
      </div>

      <div v-else class="file-bar">
        <PlaySquareOutlined class="file-icon" />
        <div class="file-meta">
          <b>{{ fileName }}</b>
          <span v-if="uploading" class="uploading-text">上传中 {{ Math.round(progress) }}% {{ speedText }}</span>
          <span v-else-if="videoUrl" class="done-text">上传完成{{ durationText ? ` · ${durationText}` : '' }}</span>
          <span v-else class="fail-text">{{ errorText || '上传失败' }}</span>
        </div>
        <a-button type="link" :disabled="uploading" @click="pickVideo">更换视频</a-button>
        <a-progress
          class="file-progress"
          :percent="Math.round(progress)"
          :show-info="false"
          :status="errorText ? 'exception' : videoUrl ? 'success' : 'active'"
          :stroke-color="{ from: '#69b1ff', to: '#00a1d6' }"
        />
      </div>

      <h2 class="section-title">基本设置</h2>

      <div class="field">
        <label><i>*</i>封面</label>
        <div class="field-body">
          <div class="cover-edit">
            <div class="cover-box" :class="{ empty: !coverPreview }" @click="coverInputRef?.click()">
              <img v-if="coverPreview" :src="coverPreview" alt="封面" />
              <span v-else>上传封面</span>
            </div>
            <a-button :loading="coverUploading" @click="coverInputRef?.click()">
              {{ form.coverUrl ? '更改封面' : '上传封面' }}
            </a-button>
          </div>
          <template v-if="candidates.length">
            <div class="candidate-title">以下为视频截帧推荐封面<span>（点击即可设为封面）</span></div>
            <div class="candidates">
              <div
                v-for="item in candidates"
                :key="item.url"
                class="candidate"
                :class="{ on: activeCandidate === item.url }"
                @click="chooseCandidate(item)"
              >
                <img :src="item.url" alt="候选封面" />
              </div>
            </div>
          </template>
        </div>
      </div>

      <div class="field">
        <label><i>*</i>标题</label>
        <div class="field-body">
          <a-input v-model:value="form.title" maxlength="80" show-count placeholder="请输入视频标题" />
        </div>
      </div>

      <div class="field">
        <label>标签</label>
        <div class="field-body">
          <div class="tag-box">
            <span v-for="(tag, index) in tags" :key="tag" class="tag">
              {{ tag }}
              <CloseOutlined @click="removeTag(index)" />
            </span>
            <input
              v-model="tagInput"
              class="tag-input"
              :placeholder="tags.length ? '' : '按回车键 Enter 创建标签'"
              @keydown.enter.prevent="addTag"
              @blur="addTag"
            />
            <span class="tag-count">还可以添加 {{ MAX_TAGS - tags.length }} 个标签</span>
          </div>
        </div>
      </div>

      <div class="field">
        <label>简介</label>
        <div class="field-body">
          <a-textarea
            v-model:value="form.summary"
            :rows="4"
            maxlength="500"
            show-count
            placeholder="填写更全面的相关信息，让更多的人能找到你的视频吧"
          />
        </div>
      </div>

      <div class="field">
        <label>访问权限</label>
        <div class="field-body perm-row">
          <a-select v-model:value="form.accessType" :options="accessOptions" style="width: 200px" />
          <span class="perm-tip">免费：所有人可看；平台会员 / 空间会员：需对应会员</span>
        </div>
      </div>

      <div class="field">
        <label>赞踩展示</label>
        <div class="field-body perm-row">
          <a-switch
            :checked="form.showLikeDislike === 1"
            checked-children="显示"
            un-checked-children="隐藏"
            @change="onShowLikeDislikeChange"
          />
          <span class="perm-tip">关闭后播放页不展示该视频的点赞 / 点踩数，且不能投票</span>
        </div>
      </div>

      <div class="ft">
        <a-button size="large" @click="router.push('/video')">取消</a-button>
        <a-button type="primary" size="large" class="submit-btn" :loading="submitting" @click="submit">
          立即投稿
        </a-button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.upload-page { padding: 24px 0 48px; }
.box { padding: 24px 28px 32px; }
.hd { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
.hd h1 { margin: 0; font-size: 20px; color: #18191c; }
.tips { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 22px; }
.tip b { display: block; font-size: 13px; color: #18191c; margin-bottom: 6px; }
.tip span { font-size: 12px; color: #9499a0; line-height: 1.6; }
.hidden-input { display: none; }
.dropzone {
  border: 1.5px dashed #d5dee9;
  border-radius: 8px;
  padding: 60px 0;
  text-align: center;
  background: #f8fafc;
  cursor: pointer;
  transition: border-color 0.18s ease, background 0.18s ease;
}
.dropzone:hover, .dropzone.dragging { border-color: #00a1d6; background: #f0f9ff; }
.drop-icon { font-size: 52px; color: #c0c6cc; }
.dropzone p { margin: 14px 0 20px; font-size: 13px; color: #9499a0; }
.upload-btn { min-width: 160px; }
.file-bar {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px 20px;
  border: 1px solid #eef2f7;
  border-radius: 8px;
  background: #fafbfc;
}
.file-icon { font-size: 30px; color: #00a1d6; }
.file-meta { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.file-meta b { font-size: 14px; color: #18191c; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.uploading-text { font-size: 12px; color: #00a1d6; }
.done-text { font-size: 12px; color: #52c41a; }
.fail-text { font-size: 12px; color: #f5222d; }
.file-progress { position: absolute; left: 16px; right: 16px; bottom: 6px; margin: 0; }
.section-title { margin: 26px 0 18px; font-size: 16px; color: #18191c; }
.field { display: flex; gap: 16px; margin-bottom: 22px; }
.field > label {
  width: 76px;
  flex-shrink: 0;
  padding-top: 6px;
  font-size: 13px;
  color: #18191c;
}
.field > label i { color: #f5222d; font-style: normal; margin-right: 4px; }
.field-body { flex: 1; min-width: 0; }
.cover-edit { display: flex; align-items: flex-end; gap: 12px; }
.cover-box {
  width: 168px;
  aspect-ratio: 16 / 9;
  border-radius: 6px;
  overflow: hidden;
  background: #f1f3f5;
  display: grid;
  place-items: center;
  cursor: pointer;
  border: 1px solid #eef2f7;
}
.cover-box img { width: 100%; height: 100%; object-fit: cover; }
.cover-box.empty span { font-size: 12px; color: #9499a0; }
.candidate-title { margin: 14px 0 8px; font-size: 12px; color: #61666d; }
.candidate-title span { color: #9499a0; }
.candidates { display: flex; flex-wrap: wrap; gap: 10px; }
.candidate {
  width: 128px;
  aspect-ratio: 16 / 9;
  border-radius: 6px;
  overflow: hidden;
  cursor: pointer;
  border: 2px solid transparent;
  transition: border-color 0.15s ease;
}
.candidate img { width: 100%; height: 100%; object-fit: cover; }
.candidate:hover { border-color: #8ed6f0; }
.candidate.on { border-color: #00a1d6; }
.tag-box {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  background: #fff;
}
.tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 4px;
  background: #00a1d6;
  color: #fff;
  font-size: 12px;
}
.tag :deep(svg) { font-size: 10px; cursor: pointer; opacity: 0.85; }
.tag-input { flex: 1; min-width: 160px; border: 0; outline: none; font-size: 13px; padding: 4px 0; }
.tag-count { margin-left: auto; font-size: 12px; color: #b0b6bc; white-space: nowrap; }
.perm-row { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.perm-tip { font-size: 12px; color: #9499a0; }
.ft { display: flex; justify-content: center; gap: 16px; margin-top: 12px; }
.submit-btn { min-width: 180px; background: #00a1d6; border-color: #00a1d6; }
.submit-btn:hover { background: #00b5e5; border-color: #00b5e5; }
@media (max-width: 900px) {
  .tips { grid-template-columns: 1fr; }
  .field { flex-direction: column; gap: 8px; }
  .field > label { width: auto; padding-top: 0; }
}
</style>
