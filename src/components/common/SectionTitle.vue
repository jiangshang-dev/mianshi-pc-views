<script setup lang="ts">
defineProps<{
  title: string
  moreText?: string
  moreTo?: string
}>()
</script>

<template>
  <div class="section-title">
    <h2>{{ title }}</h2>
    <router-link v-if="moreTo" class="more" :to="moreTo">
      {{ moreText || '查看更多' }} >
    </router-link>
    <slot name="extra" />
  </div>
</template>

<style scoped lang="scss">
.section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}
h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #0f172a;
}
.more {
  font-size: 13px;
  color: #64748b;
  white-space: nowrap;
  &:hover {
    color: #1677ff;
  }
}
</style>
