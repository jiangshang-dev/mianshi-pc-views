<script setup lang="ts">
const storeUrl =
  import.meta.env.VITE_HARMONY_STORE_URL ||
  'https://appgallery.huawei.com/#/search/%E7%A0%81%E4%B8%8A%20Offer'

const features = [
  { title: '刷题练习', desc: '系统题库随时练，记录同步到 PC' },
  { title: 'AI 面试', desc: '上传简历开模拟面试，流式反馈更贴近真实' },
  { title: '专栏社区', desc: '看技术专栏、逛开发者广场、打卡攒积分' },
  { title: '积分商城', desc: '签到做任务赚积分，兑换会员与资料' },
]

const steps = [
  '打开华为应用市场 / 鸿蒙应用商店',
  '搜索「码上 Offer」或包名 com.xiaobai.mianshi',
  '安装后使用与网站相同的账号登录即可同步',
]

function openStore() {
  window.open(storeUrl, '_blank', 'noopener,noreferrer')
}
</script>

<template>
  <div class="page-wrap page">
    <section class="hero ms-card">
      <div class="copy">
        <div class="badge">HarmonyOS · 鸿蒙原生</div>
        <h1>码上 Offer<br />随时随地备战面试</h1>
        <p>
          与本站共用账号：题库进度、AI 面试、专栏、广场与积分实时同步。建议在鸿蒙设备通过官方应用商店安装。
        </p>
        <div class="cta">
          <button class="btn-primary btn-lg" type="button" @click="openStore">前往鸿蒙应用商店下载</button>
          <a class="btn-secondary btn-lg" :href="storeUrl" target="_blank" rel="noopener noreferrer">打开应用市场链接</a>
        </div>
        <div class="meta">
          <span>包名 com.xiaobai.mianshi</span>
          <span>支持手机 / 平板等鸿蒙设备</span>
        </div>
      </div>
      <div class="phone" aria-hidden="true">
        <div class="screen">
          <div class="logo">&lt;/&gt;</div>
          <b>码上 Offer</b>
          <small>刷题 · AI 面试 · 社区</small>
          <ul>
            <li>今日打卡</li>
            <li>模拟面试</li>
            <li>积分兑换</li>
          </ul>
        </div>
      </div>
    </section>

    <section class="feats">
      <div v-for="item in features" :key="item.title" class="ms-card feat">
        <h3>{{ item.title }}</h3>
        <p>{{ item.desc }}</p>
      </div>
    </section>

    <section class="ms-card how">
      <h2>如何下载</h2>
      <ol>
        <li v-for="(step, i) in steps" :key="step"><em>{{ i + 1 }}</em><span>{{ step }}</span></li>
      </ol>
      <button class="btn-primary btn-md" type="button" @click="openStore">立即前往应用商店</button>
    </section>
  </div>
</template>

<style scoped>
.page { padding: 28px 0 40px; }
.hero {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 24px;
  padding: 36px 40px;
  background:
    radial-gradient(circle at 85% 20%, rgba(255, 184, 0, 0.22), transparent 40%),
    linear-gradient(135deg, #FFFDF8, #FFFFFF 55%, #FFF8E8);
  overflow: hidden;
}
.badge {
  display: inline-flex;
  height: 28px;
  padding: 0 12px;
  align-items: center;
  border-radius: 999px;
  background: #FFF1C8;
  color: #9A6700;
  font-size: 12px;
  font-weight: 650;
}
h1 {
  margin: 14px 0 12px;
  font-size: 40px;
  line-height: 1.2;
  font-weight: 750;
  color: var(--text-main);
}
.copy > p {
  margin: 0;
  max-width: 520px;
  font-size: 15px;
  line-height: 1.75;
  color: var(--text-secondary);
}
.cta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 24px;
}
.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 18px;
  font-size: 12px;
  color: var(--text-muted);
}
.phone {
  display: flex;
  align-items: center;
  justify-content: center;
}
.screen {
  width: 220px;
  height: 400px;
  border-radius: 28px;
  border: 8px solid #1F2937;
  background: linear-gradient(180deg, #FFFBEF, #FFFFFF);
  box-shadow: 0 18px 40px rgba(23, 32, 51, 0.12);
  padding: 28px 18px;
  text-align: center;
}
.screen .logo {
  width: 56px;
  height: 56px;
  margin: 18px auto 12px;
  border-radius: 14px;
  background: var(--primary);
  color: #fff;
  display: grid;
  place-items: center;
  font-weight: 700;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}
.screen b { display: block; font-size: 18px; }
.screen small { color: var(--text-muted); font-size: 12px; }
.screen ul {
  list-style: none;
  margin: 28px 0 0;
  padding: 0;
  display: grid;
  gap: 10px;
}
.screen li {
  height: 40px;
  border-radius: 10px;
  background: #fff;
  border: 1px solid var(--border-soft);
  display: grid;
  place-items: center;
  font-size: 13px;
  color: var(--text-secondary);
}
.feats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-top: 16px;
}
.feat { padding: 18px 16px; }
.feat h3 { margin: 0 0 6px; font-size: 15px; }
.feat p { margin: 0; font-size: 13px; color: var(--text-muted); line-height: 1.6; }
.how {
  margin-top: 16px;
  padding: 24px 28px 28px;
}
.how h2 { margin: 0 0 16px; font-size: 20px; }
.how ol {
  list-style: none;
  margin: 0 0 20px;
  padding: 0;
  display: grid;
  gap: 12px;
}
.how li {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  color: var(--text-secondary);
}
.how em {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--primary);
  color: var(--text-main);
  font-style: normal;
  font-weight: 700;
  font-size: 13px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
@media (max-width: 960px) {
  .hero { grid-template-columns: 1fr; padding: 28px 24px; }
  .phone { display: none; }
  h1 { font-size: 32px; }
  .feats { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 560px) {
  .feats { grid-template-columns: 1fr; }
  .cta { flex-direction: column; }
  .cta .btn-lg { width: 100%; }
}
</style>
