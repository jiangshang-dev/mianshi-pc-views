<script setup lang="ts">
defineProps<{
  cover?: string
  icon: string
  title: string
  desc?: string
  price: string
}>()
</script>
<template>
  <div class="ms-card clickable item">
    <img v-if="cover" :src="cover" alt="" />
    <div v-else class="pic">{{ icon }}</div>
    <h3>{{ title }}</h3>
    <p>{{ desc }}</p>
    <div class="foot">
      <b>{{ price }}</b>
      <button class="btn-primary btn-sm" type="button">立即兑换</button>
    </div>
  </div>
</template>
<style scoped>
.item { height: 172px; padding: 14px; display: flex; flex-direction: column; }
.pic, img {
  width: 80px;
  height: 65px;
  object-fit: cover;
  border-radius: 8px;
  margin: 0 auto 8px;
  background: var(--bg-yellow-light);
  display: grid;
  place-items: center;
  font-size: 28px;
}
h3 { margin: 0; font-size: 14px; font-weight: 600; text-align: center; }
p {
  margin: 4px 0 0;
  font-size: 12px;
  color: var(--text-muted);
  text-align: center;
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.foot { display: flex; justify-content: space-between; align-items: center; }
.foot b { color: var(--orange); font-size: 17px; }
</style>
