<script setup lang="ts">
import HomeHeader from '@/components/home/HomeHeader.vue'
import SiteFooter from '@/components/SiteFooter.vue'
</script>

<template>
  <div class="shell">
    <HomeHeader />
    <main class="main">
      <router-view />
    </main>
    <SiteFooter />
  </div>
</template>

<style scoped>
.shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f8fc;
}
.main {
  flex: 1;
  padding: 0 0 24px;
}
</style>
