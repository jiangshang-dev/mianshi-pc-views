<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { CloudDownloadOutlined, LockOutlined } from '@ant-design/icons-vue'
import { panLinkApi } from '@/api'
import { useUserStore } from '@/stores/user'
import type { PanLink, PanLinkUnlock } from '@/types/models'

const props = defineProps<{ links: PanLink[] }>()
const router = useRouter()
const userStore = useUserStore()
const unlocked = ref<Record<string, PanLinkUnlock>>({})
const loadingId = ref('')

const panNames: Record<string, string> = {
  BAIDU: '百度网盘',
  QUARK: '夸克网盘',
  ALIYUN: '阿里云盘',
  OTHER: '网盘',
}
const accessNames: Record<string, string> = {
  FREE: '免费',
  PLATFORM_VIP: '平台会员',
  SPACE_VIP: '空间会员',
}

async function unlock(link: PanLink) {
  if (!userStore.loggedIn) {
    router.push({ path: '/login', query: { redirect: window.location.pathname } })
    return
  }
  loadingId.value = link.resourceId
  try {
    unlocked.value[link.resourceId] = await panLinkApi.unlock(link.resourceId)
  } catch (e) {
    message.error((e as Error).message)
  } finally {
    loadingId.value = ''
  }
}

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    message.success('已复制')
  } catch {
    message.error('复制失败，请手动选择复制')
  }
}
</script>

<template>
  <section v-if="links && links.length" class="pan-box">
    <h3><CloudDownloadOutlined /> 网盘资源</h3>
    <div v-for="link in links" :key="link.resourceId" class="pan-line">
      <span class="pan-name">{{ panNames[link.panType || 'OTHER'] || '网盘' }}</span>
      <span class="pan-access">{{ accessNames[link.accessType || 'FREE'] || '免费' }}</span>
      <template v-if="unlocked[link.resourceId]">
        <a class="pan-url" :href="unlocked[link.resourceId].url" target="_blank" rel="noopener noreferrer">
          {{ unlocked[link.resourceId].url }}
        </a>
        <span v-if="unlocked[link.resourceId].code" class="pan-code">
          提取码：{{ unlocked[link.resourceId].code }}
        </span>
        <button type="button" class="mini" @click="copy(unlocked[link.resourceId].url)">复制链接</button>
        <button
          v-if="unlocked[link.resourceId].code"
          type="button"
          class="mini"
          @click="copy(unlocked[link.resourceId].code || '')"
        >
          复制提取码
        </button>
      </template>
      <template v-else>
        <span class="pan-lock"><LockOutlined /> 登录并解锁后可见</span>
        <button type="button" class="mini primary" :disabled="loadingId === link.resourceId" @click="unlock(link)">
          {{ loadingId === link.resourceId ? '解锁中...' : '解锁链接' }}
        </button>
      </template>
    </div>
  </section>
</template>

<style scoped>
.pan-box {
  margin: 20px 0;
  border: 1px solid #e6ebf2;
  border-radius: 8px;
  padding: 16px 18px;
  background: #fafcff;
}
.pan-box h3 {
  margin: 0 0 10px;
  font-size: 15px;
  color: #14213d;
  display: flex;
  align-items: center;
  gap: 6px;
}
.pan-box h3 :deep(svg) {
  color: #1e80ff;
}
.pan-line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding: 8px 0;
  border-top: 1px dashed #e8eef5;
  font-size: 13px;
}
.pan-line:first-of-type {
  border-top: 0;
}
.pan-name {
  font-weight: 600;
  color: #1f2d3d;
}
.pan-access {
  height: 20px;
  padding: 0 6px;
  border-radius: 3px;
  background: #eef5ff;
  color: #1e80ff;
  font-size: 12px;
  display: inline-flex;
  align-items: center;
}
.pan-url {
  color: #1e80ff;
  word-break: break-all;
}
.pan-code {
  color: #43536a;
}
.pan-lock {
  color: #94a3b8;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.mini {
  height: 26px;
  padding: 0 10px;
  border: 1px solid #dbe4f0;
  border-radius: 4px;
  background: #fff;
  color: #5a6b82;
  font-size: 12px;
  cursor: pointer;
}
.mini.primary {
  border-color: #1e80ff;
  background: #1e80ff;
  color: #fff;
}
.mini:disabled {
  opacity: 0.6;
  cursor: default;
}
</style>
