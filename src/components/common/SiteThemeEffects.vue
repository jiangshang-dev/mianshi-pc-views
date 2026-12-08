<script setup lang="ts">
import { onMounted } from 'vue'
import { loadSiteTheme } from '@/utils/siteTheme'

const GRAY_CLASS = 'site-gray'

onMounted(async () => {
  const config = await loadSiteTheme()
  if (config?.grayActive) {
    document.documentElement.classList.add(GRAY_CLASS)
  }
})
</script>

<template>
  <span class="site-theme-effects" aria-hidden="true" />
</template>

<style scoped>
.site-theme-effects {
  display: none;
}
</style>
