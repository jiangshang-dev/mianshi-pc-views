<script setup lang="ts">
import { useRouter } from 'vue-router'
import { FireFilled, ReloadOutlined } from '@ant-design/icons-vue'
import type { HomeTopicItem } from '@/types/home'

defineProps<{
  items: HomeTopicItem[]
}>()

const emit = defineEmits<{
  refresh: []
}>()

const router = useRouter()

function openTopic(item: HomeTopicItem) {
  if (item.id.startsWith('t') || item.id.startsWith('mock')) {
    const url = `${window.location.origin}/search?q=${encodeURIComponent(item.title)}`
    window.open(url, '_blank', 'noopener,noreferrer')
    return
  }
  router.push(`/square/${item.id}`)
}
</script>

<template>
  <section class="panel">
    <div class="hd">
      <h2><span>🔥</span> 热门话题</h2>
      <button type="button" class="more" @click="emit('refresh')">
        <ReloadOutlined />
        换一换
      </button>
    </div>
    <div class="list">
      <button
        v-for="item in items"
        :key="item.id"
        type="button"
        class="row"
        @click="openTopic(item)"
      >
        <i :class="['rank', `r${item.rank}`]">{{ item.rank }}</i>
        <span class="title">{{ item.title }}</span>
        <em>
          <FireFilled />
          {{ item.heatLabel }}
        </em>
      </button>
    </div>
  </section>
</template>

<style scoped>
.panel {
  background: #fff;
  border-radius: 18px;
  padding: 22px;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
}
.hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}
h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: #0f172a;
  display: flex;
  align-items: center;
  gap: 6px;
}
.more {
  border: 0;
  background: transparent;
  color: #64748b;
  cursor: pointer;
  font-size: 13px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.more:hover {
  color: #1677ff;
}
.list {
  display: flex;
  flex-direction: column;
}
.row {
  border: 0;
  background: transparent;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 0;
  cursor: pointer;
  text-align: left;
  border-bottom: 1px solid #f1f5f9;
}
.row:last-child {
  border-bottom: 0;
}
.row:hover .title {
  color: #1677ff;
}
.rank {
  width: 22px;
  height: 22px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-style: normal;
  font-size: 12px;
  font-weight: 700;
  color: #fff;
  background: #94a3b8;
  flex-shrink: 0;
}
.rank.r1 {
  background: #ef4444;
}
.rank.r2 {
  background: #f97316;
}
.rank.r3 {
  background: #eab308;
}
.title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #0f172a;
  font-size: 14px;
}
em {
  font-style: normal;
  color: #f97316;
  font-size: 12px;
  display: inline-flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
}
</style>
