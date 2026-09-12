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

    <div class="illu" aria-hidden="true">
      <div class="books">
        <span>Java</span>
        <span>Spring</span>
        <span>MySQL</span>
        <span>AI</span>
        <span>系统设计</span>
      </div>
      <div class="desk">
        <div class="person">
          <div class="head" />
          <div class="body" />
        </div>
        <div class="laptop">
          <div class="screen">&lt;/&gt;</div>
        </div>
        <div class="cup">☕</div>
        <div class="plant">🪴</div>
      </div>
      <div class="bubble">“不断学习，遇见更好的自己！”</div>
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
.illu {
  position: relative;
  margin: 28px 0 24px;
  min-height: 260px;
}
.books {
  position: absolute;
  left: 0;
  bottom: 40px;
  display: flex;
  flex-direction: column-reverse;
  gap: 4px;
  span {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 88px;
    height: 28px;
    border-radius: 6px;
    background: linear-gradient(90deg, #1677ff, #60a5fa);
    color: #fff;
    font-size: 11px;
    font-weight: 600;
    box-shadow: 0 4px 12px rgba(22, 119, 255, 0.25);
    &:nth-child(2) {
      width: 96px;
      background: linear-gradient(90deg, #2563eb, #93c5fd);
    }
    &:nth-child(3) {
      width: 104px;
    }
    &:nth-child(4) {
      width: 80px;
      background: linear-gradient(90deg, #0ea5e9, #7dd3fc);
    }
    &:nth-child(5) {
      width: 112px;
      background: linear-gradient(90deg, #1d4ed8, #60a5fa);
    }
  }
}
.desk {
  position: absolute;
  left: 120px;
  bottom: 20px;
  width: 280px;
  height: 180px;
}
.person {
  position: absolute;
  left: 70px;
  bottom: 58px;
  z-index: 2;
}
.head {
  width: 42px;
  height: 42px;
  margin: 0 auto;
  border-radius: 50%;
  background: #fcd9b6;
}
.body {
  width: 78px;
  height: 70px;
  margin-top: -4px;
  border-radius: 24px 24px 18px 18px;
  background: linear-gradient(180deg, #3b82f6, #1d4ed8);
}
.laptop {
  position: absolute;
  left: 120px;
  bottom: 48px;
  width: 120px;
  height: 78px;
  border-radius: 10px;
  background: #e2e8f0;
  display: grid;
  place-items: center;
  box-shadow: 0 8px 20px rgba(15, 23, 42, 0.12);
}
.screen {
  width: 96px;
  height: 56px;
  border-radius: 6px;
  background: #0f172a;
  color: #60a5fa;
  display: grid;
  place-items: center;
  font-weight: 700;
}
.cup,
.plant {
  position: absolute;
  font-size: 22px;
}
.cup {
  right: 8px;
  bottom: 52px;
}
.plant {
  left: 18px;
  bottom: 52px;
}
.bubble {
  position: absolute;
  right: 20px;
  top: 24px;
  max-width: 200px;
  padding: 12px 14px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.9);
  color: #1677ff;
  font-size: 13px;
  line-height: 1.5;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08);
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
}
</style>
