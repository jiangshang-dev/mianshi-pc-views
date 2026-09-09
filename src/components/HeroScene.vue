<template>
  <div class="hero-art">
    <div class="desk"></div>
    <div class="laptop">
      <div class="screen">
        <div class="code">&lt;/&gt;</div>
        <div class="hello">Hello Better Developer</div>
      </div>
      <div class="base"></div>
    </div>
    <div class="books">
      <span>Think</span>
      <span>Build</span>
      <span>Grow</span>
    </div>
    <div class="mug"></div>
    <div class="plant">
      <i></i>
      <i></i>
      <b></b>
    </div>
  </div>
</template>

<style scoped>
.hero-art {
  position: relative;
  height: 320px;
}
.desk {
  position: absolute;
  left: 24px;
  right: 24px;
  bottom: 36px;
  height: 18px;
  background: #d6b28c;
  border-radius: 8px;
}
.laptop {
  position: absolute;
  left: 70px;
  bottom: 52px;
  width: 250px;
}
.screen {
  height: 150px;
  background: linear-gradient(180deg, #1d4ed8, #2563eb);
  border-radius: 12px 12px 4px 4px;
  color: #fff;
  padding: 22px 18px;
  box-shadow: 0 18px 30px rgba(37, 99, 235, 0.25);
}
.code { font-size: 28px; font-family: ui-monospace, Menlo, monospace; }
.hello { margin-top: 12px; font-size: 16px; font-weight: 600; }
.base {
  height: 12px;
  background: #e5e7eb;
  border-radius: 0 0 16px 16px;
}
.books {
  position: absolute;
  right: 78px;
  bottom: 54px;
  display: flex;
  gap: 6px;
  align-items: flex-end;
}
.books span {
  writing-mode: vertical-rl;
  color: #fff;
  font-size: 12px;
  border-radius: 4px;
  padding: 10px 5px;
}
.books span:nth-child(1) { height: 92px; background: #60a5fa; }
.books span:nth-child(2) { height: 108px; background: #f59e0b; }
.books span:nth-child(3) { height: 80px; background: #34d399; }
.mug {
  position: absolute;
  left: 28px;
  bottom: 54px;
  width: 28px;
  height: 34px;
  background: #fff;
  border: 3px solid #d1d5db;
  border-radius: 0 0 10px 10px;
}
.plant {
  position: absolute;
  right: 30px;
  bottom: 54px;
  width: 36px;
}
.plant b {
  display: block;
  height: 18px;
  background: #fb923c;
  border-radius: 0 0 8px 8px;
}
.plant i {
  display: block;
  width: 16px;
  height: 22px;
  background: #22c55e;
  border-radius: 50% 0;
  margin: -10px auto 0;
}
.plant i:first-child { transform: rotate(-20deg); }
</style>
