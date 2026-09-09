<script setup lang="ts">
defineProps<{ title: string; more?: string }>()
defineEmits<{ more: [] }>()
</script>
<template>
  <div class="sec-hd">
    <b>{{ title }}</b>
    <a v-if="more" class="link" @click="$emit('more')">{{ more }}</a>
    <slot name="extra" />
  </div>
</template>
