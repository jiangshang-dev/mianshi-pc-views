<script setup lang="ts">
import TopBar from '@/components/common/TopBar.vue'
import BrandHeader from '@/components/common/BrandHeader.vue'

defineProps<{
  motto?: string
}>()
</script>

<template>
  <header class="site-header">
    <TopBar />
    <BrandHeader :motto="motto" />
  </header>
</template>

<style scoped lang="scss">
.site-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: #fff;
}
</style>
