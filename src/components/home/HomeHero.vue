<script setup lang="ts">
import { ref } from 'vue'
import { SearchOutlined } from '@ant-design/icons-vue'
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
      <div class="decor left-note">
        <p>学习 · 交流 · 成长</p>
        <span>和优秀的人一起进步！</span>
      </div>

      <div class="center">
        <h1>用技术，赢得更好的<span>未来</span></h1>
        <p class="sub">搜索你感兴趣的技术内容、面试题、图书或话题</p>

        <div class="search">
          <SearchOutlined class="ico" />
          <input
            v-model="keyword"
            placeholder="搜索面试题 / 技术文章 / 图书 / 专栏 / 论坛话题"
            @keyup.enter="handleSearch()"
          />
          <button type="button" @click="handleSearch()">搜索</button>
        </div>

        <div class="hots">
          <em>热门搜索：</em>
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

      <div class="decor right-art">
        <div class="bubble">Hello Developer!</div>
        <div class="robot" aria-hidden="true">
          <div class="antenna" />
          <div class="head">
            <span class="eye" />
            <span class="eye" />
          </div>
          <div class="body">
            <div class="panel" />
          </div>
          <div class="arm left" />
          <div class="arm right" />
        </div>
      </div>

      <svg class="hills" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,80 C180,40 320,110 520,70 C720,30 860,100 1080,60 C1240,30 1360,70 1440,50 L1440,120 L0,120 Z" fill="#dff0ff" opacity="0.7" />
        <path d="M0,95 C220,60 380,110 620,80 C860,50 1040,110 1240,75 C1340,58 1400,80 1440,70 L1440,120 L0,120 Z" fill="#cfe7ff" opacity="0.55" />
      </svg>
    </div>
  </section>
</template>

<style scoped>
.hero {
  background: linear-gradient(180deg, #eaf5ff 0%, #f8fbff 100%);
  overflow: hidden;
}
.hero-inner {
  position: relative;
  min-height: 310px;
  display: grid;
  place-items: center;
  padding: 36px 0 48px;
}
.center {
  position: relative;
  z-index: 2;
  width: min(760px, 100%);
  text-align: center;
}
h1 {
  margin: 0;
  font-size: 44px;
  font-weight: 800;
  line-height: 1.25;
  color: #0f172a;
}
h1 span {
  color: #1677ff;
}
.sub {
  margin: 12px 0 0;
  font-size: 17px;
  color: #64748b;
}
.search {
  margin: 28px auto 0;
  width: 100%;
  height: 60px;
  background: #fff;
  border-radius: 30px;
  box-shadow: 0 8px 30px rgba(22, 119, 255, 0.1);
  display: flex;
  align-items: center;
  padding: 6px 6px 6px 22px;
  gap: 10px;
}
.ico {
  color: #94a3b8;
  font-size: 18px;
}
.search input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: none;
  font-size: 15px;
  color: #0f172a;
  background: transparent;
}
.search input::placeholder {
  color: #94a3b8;
}
.search button {
  width: 130px;
  height: 48px;
  border: 0;
  border-radius: 24px;
  background: #1677ff;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
}
.search button:hover {
  background: #3b8bff;
}
.hots {
  margin-top: 18px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 10px;
}
.hots em {
  font-style: normal;
  color: #64748b;
  font-size: 13px;
}
.tag {
  height: 30px;
  padding: 0 14px;
  border: 0;
  border-radius: 15px;
  background: #eef5ff;
  color: #365a7c;
  font-size: 13px;
  cursor: pointer;
}
.tag:hover {
  background: #dcecff;
  color: #1677ff;
}
.decor {
  position: absolute;
  z-index: 1;
  pointer-events: none;
}
.left-note {
  left: 8px;
  top: 56px;
  color: #5b8def;
  transform: rotate(-8deg);
  font-family: 'Segoe Print', 'Comic Sans MS', cursive;
}
.left-note p {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
}
.left-note span {
  display: block;
  margin-top: 8px;
  font-size: 14px;
  opacity: 0.9;
}
.right-art {
  right: 12px;
  bottom: 28px;
  width: 260px;
  height: 220px;
}
.bubble {
  position: absolute;
  right: 18px;
  top: 8px;
  background: #fff;
  color: #1677ff;
  border-radius: 16px;
  padding: 8px 12px;
  font-size: 13px;
  font-weight: 700;
  box-shadow: 0 8px 20px rgba(22, 119, 255, 0.12);
  font-family: 'Segoe Print', 'Comic Sans MS', cursive;
}
.bubble::after {
  content: '';
  position: absolute;
  left: 18px;
  bottom: -8px;
  border-width: 8px 8px 0 8px;
  border-style: solid;
  border-color: #fff transparent transparent transparent;
}
.robot {
  position: absolute;
  left: 40px;
  bottom: 8px;
  width: 160px;
  height: 170px;
}
.antenna {
  width: 8px;
  height: 22px;
  margin: 0 auto 4px;
  background: #94a3b8;
  border-radius: 8px;
  position: relative;
}
.antenna::before {
  content: '';
  position: absolute;
  top: -8px;
  left: -4px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #60a5fa;
}
.head {
  width: 96px;
  height: 72px;
  margin: 0 auto;
  background: #f8fafc;
  border: 3px solid #cbd5e1;
  border-radius: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.08);
}
.eye {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #0f172a;
  box-shadow: inset 0 -3px 0 #38bdf8;
}
.body {
  width: 110px;
  height: 78px;
  margin: 8px auto 0;
  background: #e2e8f0;
  border-radius: 22px;
  display: grid;
  place-items: center;
}
.panel {
  width: 54px;
  height: 34px;
  border-radius: 10px;
  background: linear-gradient(180deg, #93c5fd, #1677ff);
}
.arm {
  position: absolute;
  top: 98px;
  width: 18px;
  height: 46px;
  background: #cbd5e1;
  border-radius: 12px;
}
.arm.left {
  left: 18px;
  transform: rotate(28deg);
}
.arm.right {
  right: 18px;
  transform: rotate(-18deg);
}
.hills {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  width: 100%;
  height: 90px;
  z-index: 0;
}
@media (max-width: 1200px) {
  .left-note,
  .right-art {
    display: none;
  }
  h1 {
    font-size: 34px;
  }
}
@media (max-width: 720px) {
  .search {
    height: auto;
    flex-wrap: wrap;
    border-radius: 20px;
    padding: 12px;
  }
  .search button {
    width: 100%;
  }
}
</style>
