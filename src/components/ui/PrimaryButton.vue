<script setup lang="ts">
withDefaults(defineProps<{ size?: 'lg' | 'md' | 'sm' }>(), { size: 'md' })
</script>
<template>
  <button class="btn-primary" :class="`btn-${size}`" type="button"><slot /></button>
</template>
