<script setup lang="ts">
import {
  BookOutlined,
  CheckCircleFilled,
  CloudSyncOutlined,
  CommentOutlined,
  GiftOutlined,
  MobileOutlined,
  ProfileOutlined,
  RobotOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons-vue'

/** 华为应用市场官方下载页 */
const STORE_URL =
  'https://appgallery.huawei.com/app/detail?id=com.xiaobai.mianshi&channelId=SHARE&source=appshare'

const highlights = [
  {
    icon: ProfileOutlined,
    title: '系统面试题库',
    desc: '按技术分类刷高频题，进度与 PC 同步，通勤碎片时间也能练。',
  },
  {
    icon: RobotOutlined,
    title: 'AI 模拟面试',
    desc: '贴近真实流程的问答与反馈，帮你提前适应大厂面试节奏。',
  },
  {
    icon: BookOutlined,
    title: '技术图书 & 专栏',
    desc: '精选技术书与专栏文章，边学边记，形成自己的知识体系。',
  },
  {
    icon: CommentOutlined,
    title: '开发者广场',
    desc: '问答、面试经验、求职打卡，和同行一起交流成长。',
  },
  {
    icon: GiftOutlined,
    title: '积分商城',
    desc: '签到做任务攒积分，兑换会员权益与学习资料。',
  },
  {
    icon: CloudSyncOutlined,
    title: '多端账号互通',
    desc: '与本站同一账号登录，刷题、面试、积分实时同步。',
  },
]

const whyList = [
  '鸿蒙原生体验，流畅稳定',
  '与 PC 网站共用后端与账号',
  '随时随地刷题、模拟面试',
  '官方应用市场安全下载',
]

const steps = [
  { title: '打开下载链接', desc: '点击下方按钮进入华为应用市场商品页' },
  { title: '确认应用信息', desc: '包名 com.xiaobai.mianshi，应用名「码上 Offer」' },
  { title: '安装并登录', desc: '使用与网站相同的账号登录即可同步学习数据' },
]

function openStore() {
  window.open(STORE_URL, '_blank', 'noopener,noreferrer')
}
</script>

<template>
  <div class="download-page">
    <section class="hero">
      <div class="page-wrap hero-inner">
        <div class="copy">
          <div class="badge">
            <MobileOutlined />
            HarmonyOS · 鸿蒙原生应用
          </div>
          <h1>
            码上 Offer
            <span>随身携带的面试学习助手</span>
          </h1>
          <p class="lead">
            在手机与平板上刷题、AI 模拟面试、读专栏、逛广场、兑积分。
            与本站账号完全互通，学习进度不错过。
          </p>
          <div class="cta">
            <button class="primary" type="button" @click="openStore">
              前往鸿蒙应用商店下载
            </button>
            <a class="ghost" :href="STORE_URL" target="_blank" rel="noopener noreferrer">
              打开应用市场链接
            </a>
          </div>
          <div class="meta">
            <span>包名 com.xiaobai.mianshi</span>
            <span>支持手机 / 平板等鸿蒙设备</span>
            <span>官方 AppGallery 分发</span>
          </div>
        </div>

        <div class="phone-wrap" aria-hidden="true">
          <div class="phone">
            <div class="notch" />
            <div class="screen">
              <div class="logo">J</div>
              <b>码上 Offer</b>
              <small>刷题 · AI 面试 · 社区</small>
              <ul>
                <li>今日打卡</li>
                <li>模拟面试</li>
                <li>积分兑换</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>

    <div class="page-wrap body">
      <section class="block">
        <div class="sec-hd">
          <h2>App 能做什么</h2>
          <p>覆盖备战面试的完整链路，随时打开就能学</p>
        </div>
        <div class="feat-grid">
          <article v-for="item in highlights" :key="item.title" class="feat">
            <span class="ico"><component :is="item.icon" /></span>
            <h3>{{ item.title }}</h3>
            <p>{{ item.desc }}</p>
          </article>
        </div>
      </section>

      <section class="why-row">
        <div class="why-card">
          <h2>
            <SafetyCertificateOutlined />
            为什么选择鸿蒙版
          </h2>
          <ul>
            <li v-for="item in whyList" :key="item">
              <CheckCircleFilled />
              <span>{{ item }}</span>
            </li>
          </ul>
        </div>
        <div class="how-card">
          <h2>如何下载安装</h2>
          <ol>
            <li v-for="(step, i) in steps" :key="step.title">
              <em>{{ i + 1 }}</em>
              <div>
                <b>{{ step.title }}</b>
                <p>{{ step.desc }}</p>
              </div>
            </li>
          </ol>
          <button class="primary sm" type="button" @click="openStore">立即前往应用商店</button>
        </div>
      </section>

      <section class="bottom-cta">
        <div>
          <h2>现在就安装，把 Offer 装进口袋</h2>
          <p>华为应用市场一键下载 · 账号与 PC 同步</p>
        </div>
        <button class="primary light" type="button" @click="openStore">下载鸿蒙 App</button>
      </section>
    </div>
  </div>
</template>

<style scoped>
.download-page {
  background: #f5f8fc;
  padding-bottom: 40px;
}
.hero {
  background: linear-gradient(180deg, #eaf5ff 0%, #f8fbff 70%, #f5f8fc 100%);
  border-bottom: 1px solid #eef2f7;
}
.hero-inner {
  display: grid;
  grid-template-columns: 1.15fr 0.85fr;
  gap: 32px;
  align-items: center;
  padding: 48px 0 40px;
}
.badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 12px;
  border-radius: 999px;
  background: #e8f1ff;
  color: #1677ff;
  font-size: 12px;
  font-weight: 650;
}
h1 {
  margin: 16px 0 0;
  font-size: 40px;
  font-weight: 800;
  line-height: 1.2;
  color: #0f172a;
}
h1 span {
  display: block;
  margin-top: 8px;
  font-size: 22px;
  font-weight: 600;
  color: #1677ff;
}
.lead {
  margin: 16px 0 0;
  max-width: 540px;
  font-size: 16px;
  line-height: 1.75;
  color: #64748b;
}
.cta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 28px;
}
.primary {
  height: 48px;
  padding: 0 22px;
  border: 0;
  border-radius: 12px;
  background: #1677ff;
  color: #fff;
  font-size: 15px;
  font-weight: 650;
  cursor: pointer;
}
.primary:hover {
  background: #3b8bff;
}
.primary.sm {
  height: 42px;
  margin-top: 8px;
}
.primary.light {
  background: #fff;
  color: #1677ff;
}
.primary.light:hover {
  background: #f8fafc;
}
.ghost {
  height: 48px;
  padding: 0 20px;
  border-radius: 12px;
  border: 1px solid #cfe0ff;
  background: #fff;
  color: #1677ff;
  font-size: 15px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
}
.ghost:hover {
  background: #f8fbff;
}
.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 18px;
  font-size: 12px;
  color: #94a3b8;
}
.phone-wrap {
  display: flex;
  justify-content: center;
}
.phone {
  width: 240px;
  height: 460px;
  border-radius: 36px;
  background: #0f172a;
  padding: 12px;
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.18);
  position: relative;
}
.notch {
  position: absolute;
  top: 18px;
  left: 50%;
  transform: translateX(-50%);
  width: 88px;
  height: 8px;
  border-radius: 999px;
  background: #334155;
  z-index: 2;
}
.screen {
  height: 100%;
  border-radius: 28px;
  background: linear-gradient(180deg, #f0f7ff, #ffffff 45%);
  padding: 40px 18px 24px;
  text-align: center;
}
.logo {
  width: 64px;
  height: 64px;
  margin: 12px auto 14px;
  border-radius: 18px;
  background: linear-gradient(135deg, #1677ff, #7c5cff);
  color: #fff;
  display: grid;
  place-items: center;
  font-size: 28px;
  font-weight: 800;
}
.screen b {
  display: block;
  font-size: 20px;
  color: #0f172a;
}
.screen small {
  color: #64748b;
  font-size: 12px;
}
.screen ul {
  list-style: none;
  margin: 28px 0 0;
  padding: 0;
  display: grid;
  gap: 10px;
}
.screen li {
  height: 44px;
  border-radius: 12px;
  background: #fff;
  border: 1px solid #e8eef5;
  display: grid;
  place-items: center;
  font-size: 13px;
  color: #475569;
  box-shadow: 0 6px 16px rgba(15, 23, 42, 0.04);
}
.body {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding-top: 24px;
}
.block {
  background: #fff;
  border-radius: 20px;
  padding: 28px;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
}
.sec-hd h2 {
  margin: 0;
  font-size: 22px;
  color: #0f172a;
}
.sec-hd p {
  margin: 8px 0 0;
  color: #64748b;
  font-size: 14px;
}
.feat-grid {
  margin-top: 20px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
}
.feat {
  border: 1px solid #eef2f7;
  background: #f8fafc;
  border-radius: 16px;
  padding: 18px;
}
.ico {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: #e8f1ff;
  color: #1677ff;
  display: grid;
  place-items: center;
  font-size: 18px;
}
.feat h3 {
  margin: 12px 0 6px;
  font-size: 16px;
  color: #0f172a;
}
.feat p {
  margin: 0;
  font-size: 13px;
  line-height: 1.65;
  color: #64748b;
}
.why-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}
.why-card,
.how-card {
  background: #fff;
  border-radius: 20px;
  padding: 28px;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
}
.why-card h2,
.how-card h2 {
  margin: 0 0 18px;
  font-size: 20px;
  color: #0f172a;
  display: flex;
  align-items: center;
  gap: 8px;
}
.why-card ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 12px;
}
.why-card li {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #334155;
  font-size: 14px;
}
.why-card li :deep(.anticon) {
  color: #22c55e;
}
.how-card ol {
  list-style: none;
  margin: 0 0 8px;
  padding: 0;
  display: grid;
  gap: 14px;
}
.how-card li {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}
.how-card em {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #1677ff;
  color: #fff;
  font-style: normal;
  font-weight: 700;
  font-size: 13px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}
.how-card b {
  display: block;
  color: #0f172a;
  font-size: 14px;
}
.how-card p {
  margin: 4px 0 0;
  color: #64748b;
  font-size: 13px;
  line-height: 1.5;
}
.bottom-cta {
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
.bottom-cta h2 {
  margin: 0;
  color: #fff;
  font-size: 24px;
}
.bottom-cta p {
  margin: 8px 0 0;
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
}
@media (max-width: 1000px) {
  .hero-inner {
    grid-template-columns: 1fr;
    padding: 36px 0 28px;
  }
  .phone-wrap {
    display: none;
  }
  .feat-grid,
  .why-row {
    grid-template-columns: 1fr 1fr;
  }
}
@media (max-width: 640px) {
  h1 {
    font-size: 30px;
  }
  h1 span {
    font-size: 18px;
  }
  .feat-grid,
  .why-row {
    grid-template-columns: 1fr;
  }
  .cta {
    flex-direction: column;
  }
  .primary,
  .ghost {
    width: 100%;
    justify-content: center;
  }
  .bottom-cta {
    height: auto;
    padding: 20px;
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
