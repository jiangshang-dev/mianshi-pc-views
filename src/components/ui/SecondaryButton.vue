<script setup lang="ts">
withDefaults(defineProps<{ size?: 'lg' | 'md' | 'sm' }>(), { size: 'md' })
</script>
<template>
  <button class="btn-secondary" :class="`btn-${size}`" type="button"><slot /></button>
</template>
