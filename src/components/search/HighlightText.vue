<script setup lang="ts">
defineProps<{ text: string; keyword: string }>()

function parts(text: string, keyword: string) {
  const raw = text || ''
  const key = (keyword || '').trim()
  if (!key) return [{ text: raw, hit: false }]
  const lower = raw.toLowerCase()
  const needle = key.toLowerCase()
  const out: Array<{ text: string; hit: boolean }> = []
  let i = 0
  while (i < raw.length) {
    const idx = lower.indexOf(needle, i)
    if (idx < 0) {
      out.push({ text: raw.slice(i), hit: false })
      break
    }
    if (idx > i) out.push({ text: raw.slice(i, idx), hit: false })
    out.push({ text: raw.slice(idx, idx + key.length), hit: true })
    i = idx + key.length
  }
  return out.length ? out : [{ text: raw, hit: false }]
}
</script>

<template>
  <span class="hl">
    <template v-for="(p, idx) in parts(text, keyword)" :key="idx">
      <mark v-if="p.hit">{{ p.text }}</mark>
      <template v-else>{{ p.text }}</template>
    </template>
  </span>
</template>

<style scoped>
.hl mark {
  color: #1677ff;
  background: rgba(22, 119, 255, 0.08);
  border-radius: 3px;
  padding: 0 2px;
}
</style>
