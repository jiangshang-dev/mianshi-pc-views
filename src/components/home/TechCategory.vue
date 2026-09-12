<script setup lang="ts">
import { useRouter } from 'vue-router'
import type { HomeTechCategory } from '@/types/home'

defineProps<{
  items: HomeTechCategory[]
}>()

const router = useRouter()

function openAll() {
  router.push('/question-bank')
}

function openItem(item: HomeTechCategory) {
  if (!item.query || item.id === 'more') {
    openAll()
    return
  }
  router.push({ path: '/question-bank', query: { skill: item.query } })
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
  border-radius: 18px;
  padding: 24px;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
}
.hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
}
h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #0f172a;
}
.more {
  border: 0;
  background: transparent;
  color: #64748b;
  cursor: pointer;
  font-size: 13px;
}
.more:hover {
  color: #1677ff;
}
.grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12px;
}
.cell {
  height: 78px;
  border: 1px solid #eef2f7;
  background: #f8fafc;
  border-radius: 14px;
  padding: 0 14px;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  text-align: left;
  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
}
.cell:hover {
  transform: translateY(-3px);
  border-color: #dbeafe;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  background: #fff;
}
.ico {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: #fff;
  display: grid;
  place-items: center;
  font-size: 20px;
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
