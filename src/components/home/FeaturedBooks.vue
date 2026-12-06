<script setup lang="ts">
import { useRouter } from 'vue-router'
import { fileUrl, openBookReader } from '@/utils/format'
import type { HomeBookItem } from '@/types/home'

defineProps<{
  items: HomeBookItem[]
}>()

const router = useRouter()

function openMore() {
  router.push('/book')
}

function openBook(item: HomeBookItem) {
  openBookReader(item.id)
}
</script>

<template>
  <section class="panel">
    <div class="hd">
      <h2>精选图书</h2>
      <button type="button" class="more" @click="openMore">查看更多 &gt;</button>
    </div>
    <div class="grid">
      <button
        v-for="item in items"
        :key="item.id"
        type="button"
        class="book"
        @click="openBook(item)"
      >
        <div class="cover">
          <img v-if="fileUrl(item.coverUrl)" :src="fileUrl(item.coverUrl)" :alt="item.title" />
          <span v-else>{{ item.title.slice(0, 2) }}</span>
        </div>
        <b>{{ item.title }}</b>
        <em>{{ item.authorName || '码上 Offer' }}</em>
        <i v-if="item.tag">{{ item.tag }}</i>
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
  gap: 14px;
}
.book {
  border: 0;
  background: transparent;
  padding: 0;
  text-align: left;
  cursor: pointer;
  transition: transform 0.18s ease;
}
.book:hover {
  transform: translateY(-2px);
}
.cover {
  width: 112px;
  height: 150px;
  border-radius: 4px;
  overflow: hidden;
  background: linear-gradient(160deg, #eaf3ff, #f7fbff);
  display: grid;
  place-items: center;
  color: #1e80ff;
  font-weight: 700;
  border: 1px solid #e6ebf2;
}
.cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.book b {
  margin-top: 10px;
  font-size: 14px;
  color: #0f172a;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 40px;
}
.book em {
  display: block;
  margin-top: 4px;
  font-style: normal;
  font-size: 12px;
  color: #64748b;
}
.book i {
  display: inline-flex;
  margin-top: 8px;
  height: 22px;
  padding: 0 8px;
  border-radius: 6px;
  background: #eef5ff;
  color: #365a7c;
  font-style: normal;
  font-size: 12px;
  align-items: center;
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
