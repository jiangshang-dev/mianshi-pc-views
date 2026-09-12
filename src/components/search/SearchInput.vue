<script setup lang="ts">
import { computed } from 'vue'
import { CloseCircleFilled, SearchOutlined } from '@ant-design/icons-vue'

const props = defineProps<{ modelValue: string }>()
const emit = defineEmits<{ 'update:modelValue': [string]; search: [string]; clear: [] }>()

const value = computed({
  get: () => props.modelValue,
  set: (v: string) => emit('update:modelValue', v),
})

function submit() {
  emit('search', value.value.trim())
}

function clear() {
  value.value = ''
  emit('clear')
}
</script>

<template>
  <div class="search-input">
    <SearchOutlined class="ico" />
    <input
      v-model="value"
      type="text"
      placeholder="搜索面试题 / 图书 / 专栏 / 论坛"
      @keyup.enter="submit"
    />
    <button v-if="value" type="button" class="clear" aria-label="清除" @click="clear">
      <CloseCircleFilled />
    </button>
    <button type="button" class="go" @click="submit">搜索</button>
  </div>
</template>

<style scoped lang="scss">
.search-input {
  width: min(760px, 100%);
  height: 58px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 6px 6px 20px;
  background: #fff;
  border-radius: 29px;
  box-shadow: 0 8px 30px rgba(22, 119, 255, 0.1);
}
.ico {
  color: #94a3b8;
  font-size: 18px;
}
input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: none;
  font-size: 15px;
  color: #0f172a;
  background: transparent;
}
.clear {
  border: 0;
  background: transparent;
  color: #cbd5e1;
  cursor: pointer;
  display: grid;
  place-items: center;
}
.go {
  width: 120px;
  height: 46px;
  border: 0;
  border-radius: 23px;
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
