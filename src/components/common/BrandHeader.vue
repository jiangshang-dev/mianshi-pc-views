<script setup lang="ts">
import { useRouter } from 'vue-router'

withDefaults(
  defineProps<{
    motto?: string
  }>(),
  {
    motto: '更好的自己，从每一次学习开始！',
  },
)

const router = useRouter()
</script>

<template>
  <div class="brand-bar">
    <div class="page-wrap brand-inner">
      <div class="brand" @click="router.push('/')">
        <span class="logo" aria-hidden="true">J</span>
        <div class="brand-text">
          <div class="brand-name">码上Offer</div>
          <div class="brand-sub">专业的程序员面试学习平台</div>
        </div>
      </div>
      <p class="motto">{{ motto }}</p>
    </div>
  </div>
</template>

<style scoped lang="scss">
.brand-bar {
  height: 76px;
  background: #ffffff;
  border-bottom: 1px solid #eef2f7;
}
.brand-inner {
  height: 76px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.brand {
  display: flex;
  align-items: center;
  gap: 14px;
  cursor: pointer;
  min-width: 0;
}
.logo {
  width: 52px;
  height: 52px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  color: #fff;
  font-weight: 800;
  font-size: 24px;
  background: linear-gradient(135deg, #1677ff 0%, #3b8bff 100%);
  flex-shrink: 0;
}
.brand-name {
  font-size: 24px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.2;
}
.brand-sub {
  margin-top: 4px;
  font-size: 14px;
  color: #64748b;
  line-height: 1.3;
}
.motto {
  margin: 0;
  color: #4f7fea;
  font-size: 18px;
  font-style: italic;
  font-family: 'Segoe Script', 'Apple Chancery', 'Brush Script MT', 'KaiTi', 'STKaiti', cursive;
  letter-spacing: 0.5px;
  white-space: nowrap;
}
@media (max-width: 900px) {
  .motto,
  .brand-sub {
    display: none;
  }
  .brand-name {
    font-size: 20px;
  }
  .logo {
    width: 44px;
    height: 44px;
    font-size: 20px;
  }
}
</style>
