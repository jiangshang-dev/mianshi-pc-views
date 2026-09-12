<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <header class="auth-header">
    <div class="inner">
      <button class="brand" type="button" @click="router.push('/')">
        <span class="logo">J</span>
        <strong>码上Offer</strong>
      </button>
      <nav>
        <router-link to="/">首页</router-link>
        <router-link to="/contact">帮助中心</router-link>
        <router-link to="/contact">联系我们</router-link>
      </nav>
    </div>
  </header>
</template>

<style scoped lang="scss">
.auth-header {
  height: 72px;
}
.inner {
  max-width: 1440px;
  margin: 0 auto;
  height: 72px;
  padding: 0 40px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  border: 0;
  background: transparent;
  cursor: pointer;
  padding: 0;
}
.logo {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  color: #fff;
  font-weight: 800;
  font-size: 22px;
  background: linear-gradient(135deg, #1677ff, #3b8bff);
}
strong {
  font-size: 23px;
  font-weight: 700;
  color: #0f172a;
}
nav {
  display: flex;
  gap: 28px;
  a {
    font-size: 14px;
    color: #64748b;
    &:hover {
      color: #1677ff;
    }
  }
}
@media (max-width: 640px) {
  .inner {
    padding: 0 20px;
  }
  nav {
    gap: 14px;
  }
}
</style>
