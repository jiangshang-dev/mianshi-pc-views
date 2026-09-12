<script setup lang="ts">
import { SearchOutlined } from '@ant-design/icons-vue'

defineProps<{ items: string[] }>()
const emit = defineEmits<{ pick: [string] }>()
</script>

<template>
  <aside class="card">
    <h3>相关搜索推荐</h3>
    <button v-for="item in items" :key="item" type="button" class="row" @click="emit('pick', item)">
      <SearchOutlined />
      <span>{{ item }}</span>
    </button>
  </aside>
</template>

<style scoped lang="scss">
.card {
  background: #fff;
  border-radius: 16px;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.05);
  padding: 18px;
}
h3 {
  margin: 0 0 12px;
  font-size: 15px;
  color: #0f172a;
}
.row {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  border: 0;
  background: transparent;
  padding: 8px 0;
  color: #334155;
  cursor: pointer;
  text-align: left;
  font-size: 13px;
  &:hover {
    color: #1677ff;
  }
}
</style>
