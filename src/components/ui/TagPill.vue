<script setup lang="ts">
withDefaults(defineProps<{ active?: boolean }>(), { active: false })
const emit = defineEmits<{ click: [e: MouseEvent] }>()
</script>
<template>
  <button class="tag-pill" type="button" :class="{ on: active }" @click="emit('click', $event)">
    <slot />
  </button>
</template>
<style scoped>
.tag-pill {
  appearance: none;
  -webkit-appearance: none;
  font: inherit;
  margin: 0;
}
</style>
