<script setup lang="ts">
import { HOT_RANK } from '@/mock/search'

const emit = defineEmits<{ pick: [string] }>()
</script>

<template>
  <aside class="card">
    <h3>🔥 热门搜索</h3>
    <button
      v-for="(item, idx) in HOT_RANK"
      :key="item.keyword"
      type="button"
      class="row"
      @click="emit('pick', item.keyword)"
    >
      <i :class="`n${idx + 1}`">{{ idx + 1 }}</i>
      <span class="kw">{{ item.keyword }}</span>
      <em>{{ item.count }}</em>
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
  display: grid;
  grid-template-columns: 22px minmax(0, 1fr) auto;
  gap: 8px;
  align-items: center;
  border: 0;
  background: transparent;
  padding: 8px 0;
  cursor: pointer;
  text-align: left;
}
i {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  font-style: normal;
  font-size: 12px;
  color: #fff;
  background: #94a3b8;
  &.n1 {
    background: #ef4444;
  }
  &.n2 {
    background: #f97316;
  }
  &.n3 {
    background: #eab308;
  }
}
.kw {
  color: #0f172a;
  font-size: 13px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
em {
  font-style: normal;
  color: #94a3b8;
  font-size: 12px;
}
</style>
