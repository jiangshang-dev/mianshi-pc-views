<script setup lang="ts">
defineProps<{ icon: string; title: string; desc: string; tone?: string }>()
</script>
<template>
  <div class="ms-card clickable feat">
    <div class="ico" :style="{ background: tone || '#FFF8E8' }">{{ icon }}</div>
    <div>
      <h3>{{ title }}</h3>
      <p>{{ desc }}</p>
    </div>
  </div>
</template>
<style scoped>
.feat {
  height: 96px;
  padding: 18px;
  display: flex;
  align-items: center;
  gap: 12px;
}
.ico {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-size: 22px;
  flex-shrink: 0;
}
h3 { margin: 0; font-size: 16px; font-weight: 600; }
p { margin: 4px 0 0; font-size: 12px; color: var(--text-muted); }
</style>
