<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  CaretRightOutlined,
  CloseOutlined,
  PauseOutlined,
  SoundOutlined,
} from '@ant-design/icons-vue'
import { loadSiteTheme } from '@/utils/siteTheme'
import { fileUrl } from '@/utils/format'
import type { SiteThemeMusic } from '@/types/models'

const music = ref<SiteThemeMusic | null>(null)
const audioRef = ref<HTMLAudioElement | null>(null)
const playing = ref(false)
const collapsed = ref(localStorage.getItem('bgm_collapsed') === '1')
const volume = ref(Number(localStorage.getItem('bgm_volume') || '0.6'))
const showVolume = ref(false)

let autoStartArmed = false

const coverUrl = computed(() => (music.value?.cover ? fileUrl(music.value.cover) : ''))
const audioUrl = computed(() => (music.value?.url ? fileUrl(music.value.url) : ''))
const canShowPlayer = computed(() => !!music.value && music.value.showPlayer)

function persist() {
  localStorage.setItem('bgm_collapsed', collapsed.value ? '1' : '0')
  localStorage.setItem('bgm_volume', String(volume.value))
}

function applyVolume() {
  if (audioRef.value) audioRef.value.volume = volume.value
}

async function tryPlay(fromUser = false) {
  const audio = audioRef.value
  if (!audio || !music.value) return
  try {
    await audio.play()
    playing.value = true
  } catch {
    playing.value = false
    if (!fromUser) armAutoStart()
  }
}

/** 浏览器会拦截有声自动播放，用户第一次交互后补播。 */
function armAutoStart() {
  if (autoStartArmed) return
  autoStartArmed = true
  const handler = () => {
    void tryPlay(true)
    cleanup()
  }
  const cleanup = () => {
    document.removeEventListener('click', handler)
    document.removeEventListener('keydown', handler)
    document.removeEventListener('touchstart', handler)
    autoStartArmed = false
  }
  document.addEventListener('click', handler)
  document.addEventListener('keydown', handler)
  document.addEventListener('touchstart', handler)
}

function togglePlay() {
  const audio = audioRef.value
  if (!audio) return
  if (audio.paused) void tryPlay(true)
  else {
    audio.pause()
    playing.value = false
  }
}

function onVolumeInput(e: Event) {
  volume.value = Number((e.target as HTMLInputElement).value)
  applyVolume()
  persist()
}

function toggleCollapse() {
  collapsed.value = !collapsed.value
  persist()
}

function onEnded() {
  playing.value = false
}

watch(
  () => music.value?.loop,
  (loop) => {
    if (audioRef.value) audioRef.value.loop = loop !== false
  },
)

onMounted(async () => {
  const config = await loadSiteTheme()
  if (!config?.music) return
  music.value = config.music
  await new Promise((resolve) => setTimeout(resolve, 50))
  applyVolume()
  if (music.value.autoplay) await tryPlay()
})

onBeforeUnmount(() => {
  audioRef.value?.pause()
})
</script>

<template>
  <div v-if="music" class="bgm">
    <audio
      ref="audioRef"
      :src="audioUrl"
      preload="auto"
      :loop="music.loop"
      @ended="onEnded"
      @play="playing = true"
      @pause="playing = false"
    />

    <button
      v-if="canShowPlayer && collapsed"
      type="button"
      class="bgm-ball"
      :class="{ playing }"
      :title="playing ? '背景音乐播放中' : '播放背景音乐'"
      @click="toggleCollapse"
    >
      <svg class="ico-music" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3v10.55A4 4 0 1 0 14 17V7h6V3h-8z" />
      </svg>
    </button>

    <div v-if="canShowPlayer && !collapsed" class="bgm-card">
      <button type="button" class="collapse" title="收起" @click="toggleCollapse">
        <CloseOutlined />
      </button>

      <div class="cover" :class="{ spinning: playing }" @click="togglePlay">
        <img v-if="coverUrl" :src="coverUrl" alt="" />
        <svg v-else class="ico-music" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 3v10.55A4 4 0 1 0 14 17V7h6V3h-8z" />
        </svg>
      </div>

      <div class="meta">
        <b>{{ music.title || '背景音乐' }}</b>
        <span>{{ music.artist || '码上 Offer' }}</span>
        <div class="waves" :class="{ on: playing }">
          <i /><i /><i /><i />
        </div>
      </div>

      <div class="ops">
        <button type="button" class="play" :title="playing ? '暂停' : '播放'" @click="togglePlay">
          <PauseOutlined v-if="playing" />
          <CaretRightOutlined v-else />
        </button>
        <button
          type="button"
          class="vol"
          title="音量"
          @mouseenter="showVolume = true"
          @mouseleave="showVolume = false"
        >
          <SoundOutlined />
        </button>
      </div>

      <div v-show="showVolume" class="volume" @mouseenter="showVolume = true" @mouseleave="showVolume = false">
        <input type="range" min="0" max="1" step="0.01" :value="volume" @input="onVolumeInput" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.bgm {
  position: fixed;
  left: 24px;
  bottom: 24px;
  z-index: 1200;
}
.ico-music {
  width: 1.05em;
  height: 1.05em;
  fill: currentColor;
  display: block;
}
.bgm-ball {
  width: 46px;
  height: 46px;
  border: 0;
  border-radius: 50%;
  background: linear-gradient(145deg, #1e80ff, #4f9dff);
  color: #fff;
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 8px 22px rgba(30, 128, 255, 0.35);
}
.bgm-ball.playing {
  animation: bgm-pulse 2s ease-in-out infinite;
}
@keyframes bgm-pulse {
  0%, 100% { box-shadow: 0 8px 22px rgba(30, 128, 255, 0.35); }
  50% { box-shadow: 0 8px 30px rgba(30, 128, 255, 0.65); }
}
.bgm-card {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  width: 286px;
  padding: 12px 14px 12px 12px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(10px);
  box-shadow: 0 12px 34px rgba(15, 23, 42, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.7);
}
.collapse {
  position: absolute;
  top: 6px;
  right: 8px;
  border: 0;
  background: transparent;
  color: #b0bccd;
  font-size: 11px;
  cursor: pointer;
  padding: 2px;
}
.collapse:hover { color: #64748b; }
.cover {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  overflow: hidden;
  background: linear-gradient(145deg, #dbeafe, #eff6ff);
  color: #1e80ff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  cursor: pointer;
  flex-shrink: 0;
}
.cover img { width: 100%; height: 100%; object-fit: cover; }
.cover.spinning { animation: bgm-spin 6s linear infinite; }
@keyframes bgm-spin {
  to { transform: rotate(360deg); }
}
.meta { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.meta b {
  font-size: 13px;
  color: #0f172a;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 130px;
}
.meta span {
  font-size: 11px;
  color: #94a3b8;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 130px;
}
.waves { display: flex; align-items: flex-end; gap: 2px; height: 10px; }
.waves i {
  width: 2px;
  height: 3px;
  border-radius: 1px;
  background: #1e80ff;
  opacity: 0.35;
}
.waves.on i { animation: bgm-wave 0.9s ease-in-out infinite; opacity: 1; }
.waves.on i:nth-child(2) { animation-delay: 0.15s; }
.waves.on i:nth-child(3) { animation-delay: 0.3s; }
.waves.on i:nth-child(4) { animation-delay: 0.45s; }
@keyframes bgm-wave {
  0%, 100% { height: 3px; }
  50% { height: 10px; }
}
.ops { display: flex; align-items: center; gap: 2px; }
.play, .vol {
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: 50%;
  background: #f1f5f9;
  color: #475569;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.play { background: #1e80ff; color: #fff; }
.play:hover { background: #3b8bff; }
.vol:hover { color: #1e80ff; }
.volume {
  position: absolute;
  left: 78px;
  right: 52px;
  bottom: -8px;
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.85);
}
.volume input { width: 100%; accent-color: #1e80ff; }
@media (max-width: 640px) {
  .bgm { left: 16px; bottom: 16px; }
  .bgm-card { width: 240px; }
}
</style>
