<script setup lang="ts">
import { useRouter } from 'vue-router'
import {
  BookOutlined,
  GiftOutlined,
  ReadOutlined,
  CommentOutlined,
  ProfileOutlined,
} from '@ant-design/icons-vue'
import type { HomeQuickEntry } from '@/types/home'
import { homeQuickEntries } from '@/constants/home'

const router = useRouter()

const iconMap = {
  bank: ProfileOutlined,
  books: BookOutlined,
  blog: ReadOutlined,
  forum: CommentOutlined,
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
  grid-template-columns: repeat(5, 1fr);
  gap: 18px;
}
.card {
  height: 100px;
  border: 0;
  background: #fff;
  border-radius: 16px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 14px;
  text-align: left;
  cursor: pointer;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}
.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
}
.ico {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  font-size: 22px;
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
