<script setup lang="ts">
import { useRouter } from 'vue-router'

defineProps<{
  points: number
  checkinReward: number
  streak: number
  todayChecked: boolean
}>()

const emit = defineEmits<{
  checkin: []
}>()

const router = useRouter()

function formatPoints(n: number) {
  return n.toLocaleString('zh-CN')
}
</script>

<template>
  <div class="points-card">
    <div class="item">
      <em>我的积分</em>
      <b>{{ formatPoints(points) }}</b>
    </div>
    <div class="item">
      <em>今日签到</em>
      <b class="reward">+{{ checkinReward }}</b>
    </div>
    <div class="item">
      <em>连续签到</em>
      <b>{{ streak }}天</b>
    </div>
    <div class="actions">
      <button type="button" class="checkin" :disabled="todayChecked" @click="emit('checkin')">
        {{ todayChecked ? '今日已签到' : '立即签到' }}
      </button>
      <button type="button" class="link" @click="router.push('/profile')">积分明细 ></button>
      <button type="button" class="link" @click="router.push('/contact')">签到规则 ></button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.points-card {
  display: grid;
  grid-template-columns: repeat(3, 1fr) auto;
  gap: 16px;
  align-items: center;
  padding: 22px 24px;
  background: #fff;
  border: 1px solid #e8eef5;
  border-radius: 20px;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
}
.item {
  em {
    display: block;
    font-style: normal;
    font-size: 13px;
    color: #64748b;
  }
  b {
    display: block;
    margin-top: 6px;
    font-size: 28px;
    color: #0f172a;
    line-height: 1.1;
  }
  .reward {
    color: #ff4d4f;
  }
}
.actions {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}
.checkin {
  height: 40px;
  min-width: 120px;
  border: 0;
  border-radius: 10px;
  background: #1677ff;
  color: #fff;
  font-weight: 600;
  cursor: pointer;
  &:disabled {
    background: #e8eef5;
    color: #94a3b8;
    cursor: default;
  }
  &:not(:disabled):hover {
    background: #0f6bef;
  }
}
.link {
  border: 0;
  background: transparent;
  color: #64748b;
  font-size: 12px;
  cursor: pointer;
  &:hover {
    color: #1677ff;
  }
}
@media (max-width: 900px) {
  .points-card {
    grid-template-columns: 1fr 1fr;
  }
  .actions {
    grid-column: 1 / -1;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
  }
}
</style>
