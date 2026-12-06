<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  AudioMutedOutlined,
  CaretRightOutlined,
  PauseOutlined,
  SoundOutlined,
} from '@ant-design/icons-vue'

const props = defineProps<{
  src: string
  poster?: string
  autoplay?: boolean
}>()

const emit = defineEmits<{
  wide: [boolean]
}>()

const rootRef = ref<HTMLElement | null>(null)
const videoRef = ref<HTMLVideoElement | null>(null)
const barRef = ref<HTMLElement | null>(null)

const playing = ref(false)
const current = ref(0)
const duration = ref(0)
const buffered = ref(0)
const volume = ref(0.8)
const muted = ref(false)
const speed = ref(1)
const webFull = ref(false)
const wide = ref(false)
const mini = ref(false)
const showControls = ref(true)
const hoverRatio = ref<number | null>(null)

const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2]
let hideTimer: ReturnType<typeof setTimeout> | undefined

const playedPct = computed(() => (duration.value ? (current.value / duration.value) * 100 : 0))
const bufferedPct = computed(() => (duration.value ? (buffered.value / duration.value) * 100 : 0))
const progressText = computed(() => `${fmt(current.value)} / ${fmt(duration.value)}`)
const hoverText = computed(() => {
  if (hoverRatio.value === null || !duration.value) return ''
  return fmt(hoverRatio.value * duration.value)
})

function fmt(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) sec = 0
  const m = Math.floor(sec / 60)
  const s = Math.floor(sec % 60)
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function togglePlay() {
  const v = videoRef.value
  if (!v) return
  if (v.paused) void v.play()
  else v.pause()
}

function onTimeUpdate() {
  const v = videoRef.value
  if (!v) return
  current.value = v.currentTime
  if (v.buffered.length) buffered.value = v.buffered.end(v.buffered.length - 1)
}

function onDuration() {
  const v = videoRef.value
  if (!v) return
  duration.value = Number.isFinite(v.duration) ? v.duration : 0
}

function onProgress() {
  const v = videoRef.value
  if (!v || !v.buffered.length) return
  buffered.value = v.buffered.end(v.buffered.length - 1)
}

function seekByRatio(ratio: number) {
  const v = videoRef.value
  if (!v || !duration.value) return
  const value = Math.min(Math.max(ratio, 0), 1)
  v.currentTime = value * duration.value
  current.value = v.currentTime
}

function onBarClick(e: MouseEvent) {
  const el = barRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  seekByRatio((e.clientX - rect.left) / rect.width)
}

function onBarMove(e: MouseEvent) {
  const el = barRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  hoverRatio.value = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1)
}

function onBarLeave() {
  hoverRatio.value = null
}

function applyVolume() {
  const v = videoRef.value
  if (!v) return
  v.volume = volume.value
  v.muted = muted.value
}

function onVolumeInput(e: Event) {
  const value = Number((e.target as HTMLInputElement).value)
  volume.value = value
  muted.value = value === 0
  applyVolume()
}

function toggleMute() {
  muted.value = !muted.value
  applyVolume()
}

function setSpeed(value: number) {
  speed.value = value
  if (videoRef.value) videoRef.value.playbackRate = value
}

function seek(delta: number) {
  const v = videoRef.value
  if (!v) return
  v.currentTime = Math.min(Math.max(v.currentTime + delta, 0), duration.value || v.duration)
}

function changeVolume(delta: number) {
  volume.value = Math.min(Math.max(volume.value + delta, 0), 1)
  muted.value = volume.value === 0
  applyVolume()
}

function toggleWide() {
  wide.value = !wide.value
  emit('wide', wide.value)
}

function toggleWebFull() {
  webFull.value = !webFull.value
  if (webFull.value) mini.value = false
}

function toggleFullscreen() {
  const el = rootRef.value
  if (!el) return
  if (document.fullscreenElement) void document.exitFullscreen()
  else void el.requestFullscreen?.()
}

function toggleMini() {
  mini.value = !mini.value
  if (mini.value) webFull.value = false
}

function showBar() {
  showControls.value = true
  if (hideTimer) clearTimeout(hideTimer)
  if (playing.value) {
    hideTimer = setTimeout(() => {
      showControls.value = false
    }, 2600)
  }
}

function onPlay() {
  playing.value = true
  showBar()
}

function onPause() {
  playing.value = false
  showControls.value = true
  if (hideTimer) clearTimeout(hideTimer)
}

function onEnded() {
  playing.value = false
  showControls.value = true
}

function onVolumeChange() {
  const v = videoRef.value
  if (!v) return
  muted.value = v.muted
  volume.value = v.volume
}

function onLeave() {
  if (playing.value) showControls.value = false
}

function onKeydown(e: KeyboardEvent) {
  const el = e.target as HTMLElement | null
  if (el && ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)) return
  if (el?.isContentEditable) return
  switch (e.code) {
    case 'Space':
    case 'KeyK':
      e.preventDefault()
      togglePlay()
      break
    case 'ArrowLeft':
      e.preventDefault()
      seek(-5)
      break
    case 'ArrowRight':
      e.preventDefault()
      seek(5)
      break
    case 'ArrowUp':
      e.preventDefault()
      changeVolume(0.05)
      break
    case 'ArrowDown':
      e.preventDefault()
      changeVolume(-0.05)
      break
    case 'KeyF':
      toggleFullscreen()
      break
    case 'KeyW':
      toggleWebFull()
      break
    default:
      break
  }
}

watch(
  () => props.src,
  () => {
    current.value = 0
    duration.value = 0
    buffered.value = 0
    playing.value = false
  },
)

onMounted(() => {
  applyVolume()
  window.addEventListener('keydown', onKeydown)
  if (props.autoplay && videoRef.value) void videoRef.value.play().catch(() => undefined)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  if (hideTimer) clearTimeout(hideTimer)
})

defineExpose({
  pause: () => videoRef.value?.pause(),
})
</script>

<template>
  <div
    ref="rootRef"
    class="bili-player"
    :class="{ 'is-web-full': webFull, 'is-mini': mini, 'is-playing': playing }"
    @mousemove="showBar"
    @mouseleave="onLeave"
  >
    <video
      ref="videoRef"
      :src="src"
      :poster="poster"
      playsinline
      @click="togglePlay"
      @dblclick="toggleWebFull"
      @timeupdate="onTimeUpdate"
      @durationchange="onDuration"
      @loadedmetadata="onDuration"
      @progress="onProgress"
      @play="onPlay"
      @pause="onPause"
      @ended="onEnded"
      @volumechange="onVolumeChange"
    />

    <slot name="overlay" />

    <button v-if="!playing" type="button" class="big-play" @click="togglePlay">
      <CaretRightOutlined />
    </button>

    <div class="controls" :class="{ hidden: !showControls }" @click.stop>
      <div
        ref="barRef"
        class="progress"
        @click="onBarClick"
        @mousemove="onBarMove"
        @mouseleave="onBarLeave"
      >
        <div class="buffered" :style="{ width: bufferedPct + '%' }" />
        <div class="played" :style="{ width: playedPct + '%' }" />
        <span class="thumb" :style="{ left: playedPct + '%' }" />
        <span v-if="hoverRatio !== null" class="hover-tip" :style="{ left: hoverRatio * 100 + '%' }">
          {{ hoverText }}
        </span>
      </div>

      <div class="bar">
        <button type="button" class="icon-btn" @click="togglePlay">
          <PauseOutlined v-if="playing" />
          <CaretRightOutlined v-else />
        </button>
        <span class="time">{{ progressText }}</span>

        <span class="spacer" />

        <span class="quality">1080P</span>

        <div class="volume">
          <button type="button" class="icon-btn" @click="toggleMute">
            <AudioMutedOutlined v-if="muted || volume === 0" />
            <SoundOutlined v-else />
          </button>
          <input
            class="volume-slider"
            type="range"
            min="0"
            max="1"
            step="0.01"
            :value="muted ? 0 : volume"
            @input="onVolumeInput"
          />
        </div>

        <div class="speed">
          <button type="button" class="text-btn">{{ speed === 1 ? '倍速' : `${speed}x` }}</button>
          <div class="speed-menu">
            <button
              v-for="item in speeds"
              :key="item"
              type="button"
              :class="{ on: item === speed }"
              @click="setSpeed(item)"
            >
              {{ item === 1 ? '1.0x' : `${item}x` }}
            </button>
          </div>
        </div>

        <button type="button" class="text-btn" title="宽屏" @click="toggleWide">
          {{ wide ? '退出宽屏' : '宽屏' }}
        </button>
        <button type="button" class="text-btn" title="网页全屏" @click="toggleWebFull">
          {{ webFull ? '退出网页全屏' : '网页全屏' }}
        </button>
        <button type="button" class="text-btn" title="全屏" @click="toggleFullscreen">全屏</button>
        <button type="button" class="text-btn" title="小窗播放" @click="toggleMini">
          {{ mini ? '退出小窗' : '小窗' }}
        </button>
      </div>
    </div>

    <button v-if="mini" type="button" class="mini-close" @click="mini = false">×</button>
  </div>
</template>

<style scoped>
.bili-player {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #000;
  border-radius: 12px;
  overflow: hidden;
  user-select: none;
}
.bili-player video { width: 100%; height: 100%; object-fit: contain; background: #000; display: block; cursor: pointer; }
.bili-player.is-web-full {
  position: fixed;
  inset: 0;
  z-index: 10000;
  border-radius: 0;
  width: 100vw;
  height: 100vh;
  aspect-ratio: auto;
}
.bili-player.is-web-full video { height: 100%; }
.bili-player.is-mini {
  position: fixed;
  right: 24px;
  bottom: 24px;
  width: 400px;
  max-width: 46vw;
  z-index: 9998;
  border-radius: 10px;
  box-shadow: 0 12px 36px rgba(0, 0, 0, 0.45);
}
.big-play {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 64px;
  height: 64px;
  border: 0;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  font-size: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.big-play:hover { background: rgba(30, 128, 255, 0.85); }
.controls {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 24px 14px 8px;
  background: linear-gradient(180deg, transparent, rgba(0, 0, 0, 0.72));
  transition: opacity 0.2s ease;
}
.controls.hidden { opacity: 0; pointer-events: none; }
.progress {
  position: relative;
  height: 4px;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.25);
  cursor: pointer;
  transition: height 0.12s ease;
}
.progress:hover { height: 6px; }
.buffered { position: absolute; inset: 0 auto 0 0; background: rgba(255, 255, 255, 0.4); border-radius: 2px; }
.played { position: absolute; inset: 0 auto 0 0; background: #1e80ff; border-radius: 2px; }
.thumb {
  position: absolute;
  top: 50%;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: #fff;
  transform: translate(-50%, -50%);
  opacity: 0;
}
.progress:hover .thumb { opacity: 1; }
.hover-tip {
  position: absolute;
  bottom: 14px;
  transform: translateX(-50%);
  padding: 2px 6px;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.8);
  color: #fff;
  font-size: 12px;
  pointer-events: none;
}
.bar { display: flex; align-items: center; gap: 10px; margin-top: 6px; color: #fff; }
.icon-btn {
  border: 0;
  background: transparent;
  color: #fff;
  font-size: 17px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  padding: 2px;
}
.icon-btn:hover { color: #1e80ff; }
.time { font-size: 12px; color: #e6e8eb; white-space: nowrap; }
.spacer { flex: 1; }
.quality { font-size: 12px; color: #dbe1e8; }
.volume { display: flex; align-items: center; gap: 4px; }
.volume-slider {
  width: 0;
  opacity: 0;
  transition: width 0.18s ease, opacity 0.18s ease;
  accent-color: #1e80ff;
}
.volume:hover .volume-slider { width: 72px; opacity: 1; }
.speed { position: relative; }
.speed-menu {
  position: absolute;
  right: 0;
  bottom: 28px;
  display: none;
  flex-direction: column;
  min-width: 76px;
  padding: 4px;
  border-radius: 8px;
  background: rgba(22, 24, 28, 0.95);
}
.speed:hover .speed-menu { display: flex; }
.speed-menu button {
  border: 0;
  background: transparent;
  color: #dbe1e8;
  font-size: 12px;
  padding: 6px 10px;
  text-align: left;
  border-radius: 5px;
  cursor: pointer;
}
.speed-menu button:hover, .speed-menu button.on { background: rgba(30, 128, 255, 0.22); color: #fff; }
.text-btn {
  border: 0;
  background: transparent;
  color: #e6e8eb;
  font-size: 12px;
  cursor: pointer;
  padding: 2px 4px;
  white-space: nowrap;
}
.text-btn:hover { color: #1e80ff; }
.mini-close {
  position: absolute;
  top: 6px;
  right: 8px;
  z-index: 2;
  border: 0;
  background: rgba(0, 0, 0, 0.5);
  color: #fff;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  cursor: pointer;
  font-size: 16px;
  line-height: 1;
}
@media (max-width: 640px) {
  .bili-player.is-mini { width: 240px; right: 12px; bottom: 12px; }
  .quality { display: none; }
  .text-btn { font-size: 11px; }
}
</style>
