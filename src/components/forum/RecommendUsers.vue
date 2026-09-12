<script setup lang="ts">
import type { ForumUserItem } from '@/types/forum'

defineProps<{
  items: ForumUserItem[]
}>()

const emit = defineEmits<{
  follow: [string]
}>()
</script>

<template>
  <aside class="users">
    <h3>推荐用户</h3>
    <div v-for="item in items" :key="item.id" class="row">
      <a-avatar :size="40">{{ item.nickname.slice(0, 1) }}</a-avatar>
      <div class="meta">
        <b>{{ item.nickname }}</b>
        <em>{{ item.tag }}</em>
      </div>
      <button
        type="button"
        class="follow"
        :class="{ on: item.followed }"
        @click="emit('follow', item.id)"
      >
        {{ item.followed ? '已关注' : '关注' }}
      </button>
    </div>
  </aside>
</template>

<style scoped lang="scss">
.users {
  margin-top: 16px;
  background: #fff;
  border: 1px solid #e8eef5;
  border-radius: 20px;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
  padding: 18px 16px;
}
h3 {
  margin: 0 0 14px;
  font-size: 16px;
  color: #0f172a;
}
.row {
  display: flex;
  align-items: center;
  gap: 10px;
  & + .row {
    margin-top: 14px;
  }
}
.meta {
  flex: 1;
  min-width: 0;
  b {
    display: block;
    font-size: 13px;
    color: #0f172a;
  }
  em {
    font-style: normal;
    font-size: 12px;
    color: #94a3b8;
  }
}
.follow {
  height: 30px;
  padding: 0 12px;
  border-radius: 8px;
  border: 1px solid #1677ff;
  background: #fff;
  color: #1677ff;
  font-size: 12px;
  cursor: pointer;
  &.on {
    border-color: #e8eef5;
    color: #94a3b8;
    background: #f8fafc;
  }
}
</style>
