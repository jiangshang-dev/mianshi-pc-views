<script setup lang="ts">
import AuthHeader from '@/components/auth/AuthHeader.vue'
import AuthBrandPanel from '@/components/auth/AuthBrandPanel.vue'
</script>

<template>
  <div class="auth-layout">
    <div class="bg" aria-hidden="true" />
    <div class="content">
      <AuthHeader />
      <div class="shell">
        <div class="grid">
          <AuthBrandPanel class="left" />
          <div class="right">
            <slot />
            <section class="why">
              <h3>为什么选择 码上Offer？</h3>
              <div class="items">
                <div>
                  <b>海量题库</b>
                  <em>覆盖大厂高频面试题</em>
                </div>
                <div>
                  <b>优质内容</b>
                  <em>技术图书与精选专栏</em>
                </div>
                <div>
                  <b>活跃社区</b>
                  <em>与开发者一起交流</em>
                </div>
                <div>
                  <b>积分商城</b>
                  <em>学习也能兑换好礼</em>
                </div>
              </div>
            </section>
            <p class="copy">© {{ new Date().getFullYear() }} 码上Offer. 让技术学习更简单，让面试更有底气！</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.auth-layout {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
}
.bg {
  position: fixed;
  inset: 0;
  z-index: 0;
  background: url('/images/auth-bg.jpg') center / cover no-repeat;
}
.content {
  position: relative;
  z-index: 1;
  min-height: 100vh;
}
.shell {
  max-width: 1440px;
  margin: 0 auto;
  padding: 12px 40px 40px;
}
.grid {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 32px;
  align-items: start;
  min-height: calc(100vh - 120px);
}
.right {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 12px;
}
.why {
  width: 480px;
  max-width: 100%;
  margin-top: 24px;
  padding: 20px 22px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.88);
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.05);
  backdrop-filter: blur(10px);
  h3 {
    margin: 0 0 14px;
    font-size: 15px;
    color: #0f172a;
  }
}
.items {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  b {
    display: block;
    font-size: 13px;
    color: #0f172a;
  }
  em {
    display: block;
    margin-top: 4px;
    font-style: normal;
    font-size: 12px;
    color: #94a3b8;
  }
}
.copy {
  margin: 18px 0 0;
  font-size: 12px;
  color: #64748b;
  text-align: center;
}
@media (max-width: 1200px) {
  .grid {
    grid-template-columns: 0.95fr 1fr;
  }
}
@media (max-width: 900px) {
  .shell {
    padding: 8px 16px 32px;
  }
  .grid {
    grid-template-columns: 1fr;
  }
  .left {
    display: none;
  }
  .why {
    width: calc(100% - 40px);
    max-width: 460px;
  }
}
</style>
