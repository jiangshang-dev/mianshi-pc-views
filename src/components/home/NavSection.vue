<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { LinkOutlined } from '@ant-design/icons-vue'
import { navApi } from '@/api'
import { fileUrl } from '@/utils/format'
import type { NavGroup, NavSite } from '@/types/models'

const groups = ref<NavGroup[]>([])
const activeId = ref('')
const failedIcons = ref<Record<string, boolean>>({})
const loaded = ref(false)

const activeGroup = computed(() => groups.value.find((g) => g.id === activeId.value) || groups.value[0])

function openSite(site: NavSite) {
  window.open(site.url, '_blank', 'noopener,noreferrer')
}

function onIconError(id: string) {
  failedIcons.value = { ...failedIcons.value, [id]: true }
}

onMounted(async () => {
  try {
    const list = await navApi.groups()
    groups.value = list || []
  } catch {
    groups.value = []
  } finally {
    loaded.value = true
  }
  if (groups.value.length) {
    activeId.value = groups.value[0].id
  }
})
</script>

<template>
  <section class="nav-sec">
    <div class="sec-hd">
      <div class="title">
        <LinkOutlined />
        <h2>导航网站</h2>
        <div class="tabs">
          <button
            v-for="g in groups"
            :key="g.id"
            type="button"
            :class="{ on: activeGroup?.id === g.id }"
            @click="activeId = g.id"
          >
            {{ g.name }}
          </button>
        </div>
      </div>
      <span class="hint">精选常用开发站点</span>
    </div>

    <div v-if="groups.length" class="site-grid">
      <a
        v-for="site in activeGroup?.sites || []"
        :key="site.id"
        class="site"
        :href="site.url"
        target="_blank"
        rel="noopener noreferrer"
        @click.prevent="openSite(site)"
      >
        <span class="ico">
          <img
            v-if="site.icon && !failedIcons[site.id]"
            :src="fileUrl(site.icon)"
            :alt="site.name"
            loading="lazy"
            @error="onIconError(site.id)"
          />
          <em v-else>{{ site.name.slice(0, 1) }}</em>
        </span>
        <span class="txt">
          <b>{{ site.name }}</b>
          <em>{{ site.description || site.url }}</em>
        </span>
      </a>
    </div>
    <div v-else class="empty">{{ loaded ? '暂无导航站点，请在后台「内容商业化 → 导航站点」中添加' : '导航站点加载中...' }}</div>
  </section>
</template>

<style scoped>
.nav-sec {
  background: #fff;
  border: 1px solid #e6ebf2;
  border-radius: 8px;
  padding: 18px 20px 20px;
}
.sec-hd {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
}
.title {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex-wrap: wrap;
}
.title :deep(svg) {
  color: #1e80ff;
  font-size: 17px;
}
.title h2 {
  margin: 0 6px 0 0;
  font-size: 16px;
  font-weight: 700;
  color: #14213d;
}
.tabs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.tabs button {
  height: 26px;
  padding: 0 10px;
  border: 1px solid #e8edf5;
  border-radius: 4px;
  background: #fafcff;
  color: #5a6b82;
  font-size: 12px;
  cursor: pointer;
}
.tabs button.on {
  border-color: #1e80ff;
  color: #1e80ff;
  background: #eef5ff;
}
.hint {
  color: #9aa7b8;
  font-size: 12px;
  flex-shrink: 0;
}
.site-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 10px;
}
.empty {
  padding: 28px 0;
  text-align: center;
  color: #9aa7b8;
  font-size: 13px;
  background: #fafcff;
  border: 1px dashed #e6ebf2;
  border-radius: 6px;
}
.site {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  border: 1px solid #eef2f7;
  border-radius: 6px;
  background: #fafcff;
  text-decoration: none;
  min-width: 0;
  transition: border-color 0.18s ease, background 0.18s ease;
}
.site:hover {
  border-color: #cfe2ff;
  background: #f4f9ff;
}
.ico {
  width: 34px;
  height: 34px;
  border-radius: 6px;
  background: #fff;
  border: 1px solid #eef2f7;
  display: grid;
  place-items: center;
  flex-shrink: 0;
  overflow: hidden;
}
.ico img {
  width: 22px;
  height: 22px;
  object-fit: contain;
}
.ico em {
  font-style: normal;
  font-size: 14px;
  font-weight: 700;
  color: #1e80ff;
}
.txt {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 2px;
}
.txt b {
  font-size: 13px;
  color: #1f2d3d;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.txt em {
  font-style: normal;
  font-size: 11px;
  color: #9aa7b8;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
@media (max-width: 1200px) {
  .site-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
}
@media (max-width: 720px) {
  .site-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .hint { display: none; }
}
</style>
