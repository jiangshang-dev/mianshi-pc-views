<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

function start() {
  router.push('/question-bank')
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
  height: 120px;
  border-radius: 20px;
  background: linear-gradient(90deg, #1677ff, #4fa8ff);
  padding: 0 36px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  box-shadow: 0 8px 28px rgba(22, 119, 255, 0.25);
}
.txt h2 {
  margin: 0;
  color: #fff;
  font-size: 24px;
  font-weight: 700;
}
.txt p {
  margin: 8px 0 0;
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
}
button {
  width: 130px;
  height: 44px;
  border: 0;
  border-radius: 22px;
  background: #fff;
  color: #1677ff;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
  flex-shrink: 0;
}
button:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.12);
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
