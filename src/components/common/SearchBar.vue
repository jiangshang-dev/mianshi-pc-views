<script setup lang="ts">
import { SearchOutlined } from '@ant-design/icons-vue'

const props = withDefaults(
  defineProps<{
    modelValue: string
    placeholder?: string
    width?: string
    buttonText?: string
  }>(),
  {
    placeholder: '请输入关键词搜索',
    width: '700px',
    buttonText: '搜索',
  },
)

const emit = defineEmits<{
  'update:modelValue': [string]
  search: [string]
}>()

function onInput(e: Event) {
  emit('update:modelValue', (e.target as HTMLInputElement).value)
}

function doSearch() {
  emit('search', props.modelValue.trim())
}
</script>

<template>
  <div class="search-bar" :style="{ maxWidth: width }">
    <SearchOutlined class="ico" />
    <input
      :value="modelValue"
      :placeholder="placeholder"
      @input="onInput"
      @keyup.enter="doSearch"
    />
    <button type="button" @click="doSearch">{{ buttonText }}</button>
  </div>
</template>

<style scoped lang="scss">
.search-bar {
  width: 100%;
  margin: 0 auto;
  height: 56px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 6px 6px 18px;
  background: #fff;
  border: 1px solid #e8eef5;
  border-radius: 16px;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
}
.ico {
  color: #94a3b8;
  font-size: 18px;
  flex-shrink: 0;
}
input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: none;
  font-size: 15px;
  color: #0f172a;
  background: transparent;
  &::placeholder {
    color: #94a3b8;
  }
}
button {
  height: 44px;
  min-width: 96px;
  padding: 0 22px;
  border: 0;
  border-radius: 12px;
  background: #1677ff;
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  flex-shrink: 0;
  &:hover {
    background: #0f6bef;
  }
}
</style>
