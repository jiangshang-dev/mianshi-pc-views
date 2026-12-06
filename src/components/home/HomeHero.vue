<script setup lang="ts">
import { ref } from 'vue'
import { SearchOutlined, FireFilled } from '@ant-design/icons-vue'
import { homeHotKeywords } from '@/constants/home'

const keyword = ref('')

function handleSearch(q?: string) {
  const value = (q ?? keyword.value).trim()
  if (!value) return
  keyword.value = value
  const url = `${window.location.origin}/search?q=${encodeURIComponent(value)}`
  window.open(url, '_blank', 'noopener,noreferrer')
}
</script>

<template>
  <section class="hero">
    <div class="page-wrap hero-inner">
      <div class="intro">
        <p class="eyebrow">技术人的学习与交流社区</p>
        <h1>码上 Offer · 让每一次学习都有回响</h1>
        <p class="sub">面试题库 · 技术专栏 · 广场论坛 · 技术图书 · 资源中心</p>
      </div>

      <div class="search-box">
        <div class="search">
          <SearchOutlined class="ico" />
          <input
            v-model="keyword"
            placeholder="搜索面试题 / 专栏 / 帖子 / 图书 / 资源"
            @keyup.enter="handleSearch()"
          />
          <button type="button" @click="handleSearch()">搜索</button>
        </div>
        <div class="hots">
          <span class="hots-label"><FireFilled /> 热门</span>
          <button
            v-for="item in homeHotKeywords"
            :key="item"
            type="button"
            class="tag"
            @click="handleSearch(item)"
          >
            {{ item }}
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  background: linear-gradient(135deg, #eef6ff 0%, #f7fbff 55%, #fff 100%);
  border-bottom: 1px solid #e8eef5;
}
.hero-inner {
  min-height: 196px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(420px, 560px);
  align-items: center;
  gap: 40px;
  padding: 32px 0;
}
.eyebrow {
  margin: 0 0 6px;
  font-size: 13px;
  color: #1e80ff;
  font-weight: 600;
  letter-spacing: 1px;
}
h1 {
  margin: 0;
  font-size: 30px;
  line-height: 1.35;
  font-weight: 800;
  color: #14213d;
}
.sub {
  margin: 10px 0 0;
  font-size: 14px;
  color: #6b7a90;
}
.search {
  height: 52px;
  background: #fff;
  border: 1px solid #dbe6f5;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 6px 0 16px;
  box-shadow: 0 3px 12px rgba(30, 128, 255, 0.07);
}
.ico {
  color: #8ca3bf;
  font-size: 17px;
}
.search input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: none;
  background: transparent;
  font-size: 14px;
  color: #14213d;
}
.search input::placeholder {
  color: #94a3b8;
}
.search button {
  width: 96px;
  height: 40px;
  border: 0;
  border-radius: 6px;
  background: #1e80ff;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}
.search button:hover {
  background: #3b8bff;
}
.hots {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.hots-label {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #f56c2d;
  font-size: 12px;
  font-weight: 600;
}
.tag {
  height: 26px;
  padding: 0 10px;
  border: 1px solid #e5edf7;
  border-radius: 4px;
  background: #fff;
  color: #5a6b82;
  font-size: 12px;
  cursor: pointer;
}
.tag:hover {
  border-color: #1e80ff;
  color: #1e80ff;
}
@media (max-width: 1100px) {
  .hero-inner {
    grid-template-columns: 1fr;
    gap: 20px;
  }
}
@media (max-width: 720px) {
  h1 {
    font-size: 22px;
  }
  .hero-inner {
    padding: 22px 0;
  }
}
</style>
