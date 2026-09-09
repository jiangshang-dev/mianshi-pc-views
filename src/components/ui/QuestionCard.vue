<script setup lang="ts">
defineProps<{
  index: number
  icon: string
  title: string
  difficulty?: string
  category?: string
  extra?: string
}>()

function tone(d?: string) {
  if (!d) return ''
  if (/简|易|初级/.test(d)) return 'easy'
  if (/困|难|高/.test(d)) return 'hard'
  return 'mid'
}
</script>
<template>
  <div class="q">
    <div class="no">{{ String(index).padStart(2, '0') }}</div>
    <div class="ico">{{ icon }}</div>
    <div class="body">
      <h3>{{ title }}</h3>
      <div class="tags">
        <span v-if="difficulty" class="diff" :class="tone(difficulty)">{{ difficulty }}</span>
        <span v-if="category">{{ category }}</span>
      </div>
    </div>
    <div class="data">{{ extra }}</div>
    <button class="btn-primary btn-sm go" type="button">开始练习</button>
  </div>
</template>
<style scoped>
.q {
  height: 86px;
  padding: 14px 16px;
  display: grid;
  grid-template-columns: 48px 42px 1fr 140px 92px;
  gap: 12px;
  align-items: center;
  background: #fff;
  border-bottom: 1px solid var(--line);
  cursor: pointer;
}
.no { color: var(--text-weak); font-weight: 700; }
.ico {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  background: var(--bg-yellow-light);
  display: grid;
  place-items: center;
  font-weight: 700;
  color: var(--orange-soft);
}
h3 { margin: 0 0 6px; font-size: 15px; font-weight: 600; }
.tags { display: flex; gap: 8px; }
.tags span {
  height: 22px;
  padding: 0 8px;
  border-radius: 4px;
  background: #F3F4F6;
  color: var(--text-muted);
  font-size: 12px;
  display: inline-flex;
  align-items: center;
}
.diff.easy { background: #DFF7E8; color: #22C55E; }
.diff.mid { background: #FFF2D8; color: #F59E0B; }
.diff.hard { background: #FFE4E4; color: #FF4D4F; }
.data { font-size: 12px; color: var(--text-muted); }
.go { width: 90px; height: 36px; }
@media (max-width: 1100px) {
  .q { grid-template-columns: 42px 1fr auto; height: auto; }
  .no, .data { display: none; }
}
</style>
