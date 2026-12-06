<script setup lang="ts">
import { useRouter } from 'vue-router'
import {
  BookOutlined,
  GiftOutlined,
  ReadOutlined,
  CommentOutlined,
  ProfileOutlined,
  VideoCameraOutlined,
} from '@ant-design/icons-vue'
import type { HomeQuickEntry } from '@/types/home'
import { homeQuickEntries } from '@/constants/home'

const router = useRouter()

const iconMap = {
  bank: ProfileOutlined,
  books: BookOutlined,
  blog: ReadOutlined,
  forum: CommentOutlined,
  video: VideoCameraOutlined,
  mall: GiftOutlined,
} as const

function onClick(item: HomeQuickEntry) {
  router.push(item.to)
}
</script>

<template>
  <section class="quick">
    <button
      v-for="item in homeQuickEntries"
      :key="item.key"
      type="button"
      class="card"
      :class="item.tone"
      @click="onClick(item)"
    >
      <span class="ico">
        <component :is="iconMap[item.key as keyof typeof iconMap]" />
      </span>
      <span class="txt">
        <b>{{ item.title }}</b>
        <em>{{ item.desc }}</em>
      </span>
    </button>
  </section>
</template>

<style scoped>
.quick {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 12px;
}
.card {
  height: 84px;
  border: 1px solid #e6ebf2;
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.18s ease, background 0.18s ease;
}
.card:hover {
  border-color: #cfe2ff;
  background: #f8fbff;
}
.ico {
  width: 42px;
  height: 42px;
  border-radius: 8px;
  display: grid;
  place-items: center;
  font-size: 20px;
  flex-shrink: 0;
}
.txt {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.txt b {
  font-size: 16px;
  color: #0f172a;
}
.txt em {
  font-style: normal;
  font-size: 13px;
  color: #64748b;
}
.blue .ico {
  background: #e8f1ff;
  color: #1677ff;
}
.green .ico {
  background: #e8f8ef;
  color: #16a34a;
}
.orange .ico {
  background: #fff1e6;
  color: #ea580c;
}
.pink .ico {
  background: #ffe8f1;
  color: #db2777;
}
.yellow .ico {
  background: #fff7df;
  color: #d97706;
}
.purple .ico {
  background: #f1eaff;
  color: #7c3aed;
}
@media (max-width: 1000px) {
  .quick {
    grid-template-columns: repeat(3, 1fr);
  }
}
@media (max-width: 640px) {
  .quick {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
