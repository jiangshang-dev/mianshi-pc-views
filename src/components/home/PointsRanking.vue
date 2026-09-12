<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { fileUrl } from '@/utils/format'
import type { HomeRankTab, HomeRankUser } from '@/types/home'
import { mockRankAll, mockRankMonth, mockRankWeek } from '@/mock/home'

const props = defineProps<{
  week?: HomeRankUser[]
  month?: HomeRankUser[]
  all?: HomeRankUser[]
}>()

const tab = ref<HomeRankTab>('week')

const list = computed(() => {
  if (tab.value === 'month') return props.month?.length ? props.month : mockRankMonth
  if (tab.value === 'all') return props.all?.length ? props.all : mockRankAll
  return props.week?.length ? props.week : mockRankWeek
})

watch(
  () => [props.week, props.month, props.all],
  () => {
    /* keep current tab */
  },
)
</script>

<template>
  <section class="panel">
    <div class="hd">
      <h2><span>🏆</span> 积分排行榜</h2>
    </div>
    <div class="tabs">
      <button type="button" :class="{ on: tab === 'week' }" @click="tab = 'week'">本周</button>
      <button type="button" :class="{ on: tab === 'month' }" @click="tab = 'month'">本月</button>
      <button type="button" :class="{ on: tab === 'all' }" @click="tab = 'all'">总榜</button>
    </div>
    <div class="list">
      <div v-for="item in list" :key="`${tab}-${item.id}`" class="row">
        <i :class="['rank', `r${item.rank}`]">{{ item.rank }}</i>
        <a-avatar :src="fileUrl(item.avatar)" :size="36">
          {{ item.nickname.slice(0, 1) }}
        </a-avatar>
        <span class="name">{{ item.nickname }}</span>
        <em>{{ item.points.toLocaleString() }}</em>
      </div>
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
  margin-bottom: 12px;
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
.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}
.tabs button {
  height: 30px;
  padding: 0 12px;
  border: 0;
  border-radius: 999px;
  background: #f1f5f9;
  color: #64748b;
  cursor: pointer;
  font-size: 13px;
}
.tabs button.on {
  background: #e8f1ff;
  color: #1677ff;
  font-weight: 600;
}
.list {
  display: flex;
  flex-direction: column;
}
.row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 0;
  border-bottom: 1px solid #f1f5f9;
}
.row:last-child {
  border-bottom: 0;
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
  color: #64748b;
  background: #e2e8f0;
  flex-shrink: 0;
}
.rank.r1,
.rank.r2,
.rank.r3 {
  color: #fff;
}
.rank.r1 {
  background: linear-gradient(135deg, #fbbf24, #f59e0b);
}
.rank.r2 {
  background: linear-gradient(135deg, #cbd5e1, #94a3b8);
}
.rank.r3 {
  background: linear-gradient(135deg, #fdba74, #ea580c);
}
.name {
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
  color: #1677ff;
  font-weight: 600;
  font-size: 13px;
}
</style>
