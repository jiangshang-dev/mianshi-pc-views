<script setup lang="ts">
import { useRouter } from 'vue-router'
import type { HomeTechCategory } from '@/types/home'

defineProps<{
  items: HomeTechCategory[]
}>()

const router = useRouter()

function openAll() {
  router.push('/question')
}

function openItem(item: HomeTechCategory) {
  if (!item.query || item.id === 'more') {
    openAll()
    return
  }
  router.push({ path: '/question', query: { skill: item.query } })
}
</script>

<template>
  <section class="panel">
    <div class="hd">
      <h2>热门技术分类</h2>
      <button type="button" class="more" @click="openAll">查看全部 &gt;</button>
    </div>
    <div class="grid">
      <button
        v-for="item in items"
        :key="item.id"
        type="button"
        class="cell"
        @click="openItem(item)"
      >
        <span class="ico">{{ item.icon }}</span>
        <span class="meta">
          <b>{{ item.name }}</b>
          <em>{{ item.countLabel }}</em>
        </span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.panel {
  background: #fff;
  border: 1px solid #e6ebf2;
  border-radius: 8px;
  padding: 18px 20px;
}
.hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}
h2 {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: #14213d;
}
.more {
  border: 0;
  background: transparent;
  color: #8492a6;
  cursor: pointer;
  font-size: 12px;
}
.more:hover {
  color: #1e80ff;
}
.grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 10px;
}
.cell {
  height: 68px;
  border: 1px solid #eef2f7;
  background: #fafcff;
  border-radius: 6px;
  padding: 0 12px;
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  text-align: left;
  transition: border-color 0.18s ease, background 0.18s ease;
}
.cell:hover {
  border-color: #cfe2ff;
  background: #f4f9ff;
}
.ico {
  width: 34px;
  height: 34px;
  border-radius: 6px;
  background: #fff;
  display: grid;
  place-items: center;
  font-size: 17px;
  flex-shrink: 0;
}
.meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}
.meta b {
  font-size: 14px;
  color: #0f172a;
}
.meta em {
  font-style: normal;
  font-size: 12px;
  color: #64748b;
}
@media (max-width: 1000px) {
  .grid {
    grid-template-columns: repeat(3, 1fr);
  }
}
@media (max-width: 640px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
