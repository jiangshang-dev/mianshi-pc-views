<script setup lang="ts">
withDefaults(defineProps<{ scene?: 'home' | 'bank' | 'interview' | 'blog' | 'square' | 'mall' }>(), {
  scene: 'home',
})
</script>

<template>
  <div class="art" :class="scene">
    <div class="glow"></div>
    <div class="laptop">
      <div class="screen">
        <div class="bar"><i></i><i></i><i></i></div>
        <div class="code">function offer() {</div>
        <div class="code indent">return 'Better You'</div>
        <div class="code">}</div>
        <div v-if="scene === 'interview'" class="face"></div>
      </div>
      <div class="base"></div>
    </div>
    <div class="person">
      <div class="head"></div>
      <div class="body"></div>
    </div>
    <div class="books">
      <span>Better</span>
      <span>Code</span>
      <span>You</span>
    </div>
    <div v-if="scene === 'home'" class="float ai">AI Mock Interview</div>
    <div v-if="scene === 'mall'" class="coin c1">分</div>
    <div v-if="scene === 'mall'" class="coin c2"></div>
    <div v-if="scene === 'mall'" class="gift"></div>
    <div v-if="scene === 'interview'" class="bubble">Hello! I'm your AI interviewer</div>
    <div v-if="scene === 'interview'" class="resume">简历解析中 80%</div>
    <p class="slogan">
      {{ scene === 'mall' ? '积分少成多 兑换更好的自己！' : scene === 'square' ? '技术人的成长不孤单！' : '好的技术内容 让每一次积累都有价值!' }}
    </p>
  </div>
</template>

<style scoped>
.art {
  position: relative;
  height: 260px;
  overflow: hidden;
}
.glow {
  position: absolute;
  right: 20px;
  top: 20px;
  width: 180px;
  height: 180px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 184, 0, 0.28), transparent 70%);
}
.laptop {
  position: absolute;
  left: 70px;
  bottom: 28px;
  width: 220px;
}
.screen {
  height: 132px;
  background: #1F2937;
  border-radius: 10px 10px 4px 4px;
  padding: 10px 12px;
  color: #FDE68A;
  box-shadow: 0 14px 24px rgba(23, 32, 51, 0.12);
}
.bar { display: flex; gap: 4px; margin-bottom: 8px; }
.bar i { width: 8px; height: 8px; border-radius: 50%; background: #FBBF24; }
.bar i:first-child { background: #F87171; }
.bar i:last-child { background: #34D399; }
.code { font-size: 12px; font-family: ui-monospace, Menlo, monospace; line-height: 1.6; }
.indent { padding-left: 14px; color: #F59E0B; }
.face {
  position: absolute;
  right: 18px;
  top: 36px;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: #FDE68A;
  box-shadow: inset 0 -6px 0 #F59E0B;
}
.base { height: 10px; background: #E5E7EB; border-radius: 0 0 12px 12px; }
.person {
  position: absolute;
  left: 18px;
  bottom: 28px;
}
.head {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #FDE68A;
  margin: 0 auto 4px;
}
.body {
  width: 36px;
  height: 42px;
  background: #FFB800;
  border-radius: 12px 12px 8px 8px;
}
.books {
  position: absolute;
  right: 36px;
  bottom: 28px;
  display: flex;
  gap: 5px;
  align-items: flex-end;
}
.books span {
  writing-mode: vertical-rl;
  color: #fff;
  font-size: 11px;
  border-radius: 4px;
  padding: 8px 4px;
}
.books span:nth-child(1) { height: 78px; background: #F59E0B; }
.books span:nth-child(2) { height: 96px; background: #FFB800; }
.books span:nth-child(3) { height: 70px; background: #F97316; }
.float, .bubble, .resume {
  position: absolute;
  background: #fff;
  border-radius: 10px;
  box-shadow: var(--shadow);
  padding: 8px 12px;
  font-size: 12px;
  color: var(--text-main);
}
.float { right: 24px; top: 36px; }
.bubble { right: 16px; top: 28px; max-width: 160px; }
.resume { right: 16px; bottom: 86px; width: 150px; color: var(--orange); }
.coin {
  position: absolute;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #FFB800;
  color: #fff;
  display: grid;
  place-items: center;
  font-weight: 700;
}
.c1 { right: 120px; top: 24px; }
.c2 { right: 70px; top: 64px; width: 22px; height: 22px; }
.gift {
  position: absolute;
  right: 88px;
  bottom: 88px;
  width: 34px;
  height: 28px;
  background: #F97316;
  border-radius: 4px;
}
.slogan {
  position: absolute;
  left: 16px;
  top: 12px;
  margin: 0;
  font-size: 12px;
  color: var(--orange-soft);
  font-weight: 600;
}
.interview .laptop { left: 40px; }
.mall .laptop { left: 40px; }
</style>
