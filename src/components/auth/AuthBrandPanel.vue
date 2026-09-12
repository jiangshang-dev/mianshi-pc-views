<script setup lang="ts">
const stats = [
  { value: '1000+', label: '精选面试题' },
  { value: '500+', label: '技术图书' },
  { value: '100+', label: '优质专栏' },
  { value: '10万+', label: '开发者学习' },
]
</script>

<template>
  <section class="brand-panel">
    <h1>
      更高效的
      <em>程序员</em>
      面试学习平台
    </h1>
    <p class="sub">
      刷题 · 看书 · 读专栏 · 参与讨论 · AI模拟面试
      <br />
      让每一次学习，都离 Offer 更近一步！
    </p>

    <div class="hero-art">
      <img src="/images/auth-hero.jpg" alt="码上Offer 学习场景" />
    </div>

    <div class="stats">
      <div v-for="item in stats" :key="item.label" class="stat">
        <b>{{ item.value }}</b>
        <em>{{ item.label }}</em>
      </div>
    </div>

    <p class="quote">技术改变机会，学习成就未来</p>
  </section>
</template>

<style scoped lang="scss">
.brand-panel {
  padding: 24px 24px 12px 8px;
}
h1 {
  margin: 0;
  font-size: 46px;
  font-weight: 800;
  line-height: 1.3;
  color: #0f172a;
  em {
    font-style: normal;
    color: #1677ff;
  }
}
.sub {
  margin: 16px 0 0;
  font-size: 17px;
  color: #64748b;
  line-height: 1.8;
}
.hero-art {
  margin: 22px 0 24px;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 16px 40px rgba(15, 23, 42, 0.08);
  background: #eaf5ff;
  img {
    display: block;
    width: 100%;
    height: auto;
    max-height: 360px;
    object-fit: cover;
    object-position: left center;
  }
}
.stats {
  width: min(600px, 100%);
  height: 95px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.75);
  box-shadow: 0 8px 30px rgba(15, 23, 42, 0.05);
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  align-items: center;
  padding: 0 8px;
  backdrop-filter: blur(8px);
}
.stat {
  text-align: center;
  b {
    display: block;
    font-size: 22px;
    font-weight: 700;
    color: #0f172a;
  }
  em {
    display: block;
    margin-top: 4px;
    font-style: normal;
    font-size: 13px;
    color: #94a3b8;
  }
}
.quote {
  margin: 22px 0 0;
  text-align: center;
  width: min(600px, 100%);
  font-size: 14px;
  color: #94a3b8;
}
@media (max-width: 1200px) {
  h1 {
    font-size: 36px;
  }
  .hero-art img {
    max-height: 280px;
  }
}
</style>
