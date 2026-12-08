<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import HomeHeader from '@/components/home/HomeHeader.vue'
import SiteFooter from '@/components/SiteFooter.vue'
import CustomerServiceWidget from '@/components/CustomerServiceWidget.vue'
import BgMusicPlayer from '@/components/common/BgMusicPlayer.vue'

const route = useRoute()
const motto = computed(() => (route.meta.motto as string) || undefined)
</script>

<template>
  <div class="shell">
    <HomeHeader :motto="motto" />
    <main class="main">
      <router-view />
    </main>
    <SiteFooter />
    <CustomerServiceWidget />
    <BgMusicPlayer />
  </div>
</template>

<style scoped lang="scss">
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
