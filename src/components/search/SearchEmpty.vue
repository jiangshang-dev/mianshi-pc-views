<script setup lang="ts">
import { SearchOutlined } from '@ant-design/icons-vue'

const tips = ['Java', 'Spring', 'MySQL', 'Redis', 'AI', '系统设计']
const emit = defineEmits<{ pick: [string] }>()
</script>

<template>
  <div class="empty">
    <div class="ico"><SearchOutlined /></div>
    <h3>没有找到相关内容</h3>
    <p>换个关键词试试吧</p>
    <div class="tips">
      <button v-for="t in tips" :key="t" type="button" @click="emit('pick', t)">{{ t }}</button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.empty {
  padding: 48px 16px;
  text-align: center;
}
.ico {
  width: 64px;
  height: 64px;
  margin: 0 auto 12px;
  border-radius: 50%;
  background: #eaf3ff;
  color: #1677ff;
  display: grid;
  place-items: center;
  font-size: 28px;
}
h3 {
  margin: 0;
  color: #0f172a;
}
p {
  margin: 8px 0 16px;
  color: #94a3b8;
}
.tips {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  button {
    border: 0;
    background: #f1f5f9;
    color: #64748b;
    border-radius: 999px;
    padding: 6px 14px;
    cursor: pointer;
    &:hover {
      color: #1677ff;
      background: #eaf3ff;
    }
  }
}
</style>
