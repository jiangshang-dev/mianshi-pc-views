<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

function start() {
  router.push('/question')
}
</script>

<template>
  <section class="banner">
    <div class="txt">
      <h2>每天进步一点点，离 Offer 更近一步！</h2>
      <p>刷题 · 看书 · 读文章 · 参与讨论 · 积分兑换</p>
    </div>
    <button type="button" @click="start">立即开始</button>
  </section>
</template>

<style scoped>
.banner {
  height: 96px;
  border-radius: 8px;
  background: linear-gradient(90deg, #1e80ff, #4b9bff);
  padding: 0 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}
.txt h2 {
  margin: 0;
  color: #fff;
  font-size: 20px;
  font-weight: 700;
}
.txt p {
  margin: 6px 0 0;
  color: rgba(255, 255, 255, 0.9);
  font-size: 13px;
}
button {
  width: 112px;
  height: 38px;
  border: 0;
  border-radius: 6px;
  background: #fff;
  color: #1e80ff;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  flex-shrink: 0;
}
button:hover {
  background: #eef6ff;
}
@media (max-width: 720px) {
  .banner {
    height: auto;
    padding: 20px;
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
