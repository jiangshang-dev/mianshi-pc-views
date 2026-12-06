<script setup lang="ts">
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons-vue'
import type { PanLinkInput } from '@/types/models'

const props = defineProps<{ modelValue: PanLinkInput[] }>()
const emit = defineEmits<{ (e: 'update:modelValue', value: PanLinkInput[]): void }>()

const panOptions = [
  { label: '百度网盘', value: 'BAIDU' },
  { label: '夸克网盘', value: 'QUARK' },
  { label: '阿里云盘', value: 'ALIYUN' },
  { label: '其他', value: 'OTHER' },
]

const accessOptions = [
  { label: '免费公开', value: 'FREE' },
  { label: '平台会员', value: 'PLATFORM_VIP' },
  { label: '空间会员', value: 'SPACE_VIP' },
]

function update(index: number, patch: Partial<PanLinkInput>) {
  const next = props.modelValue.map((row, i) => (i === index ? { ...row, ...patch } : row))
  emit('update:modelValue', next)
}

function add() {
  if (props.modelValue.length >= 5) return
  emit('update:modelValue', [
    ...props.modelValue,
    { panType: 'BAIDU', url: '', code: '', accessType: 'FREE' },
  ])
}

function remove(index: number) {
  emit('update:modelValue', props.modelValue.filter((_, i) => i !== index))
}
</script>

<template>
  <div class="pan-editor">
    <div v-for="(row, index) in modelValue" :key="index" class="pan-row">
      <a-select
        :value="row.panType"
        :options="panOptions"
        style="width: 120px"
        @change="(v: string) => update(index, { panType: v })"
      />
      <a-input
        :value="row.url"
        placeholder="网盘分享链接，https:// 开头"
        @update:value="(v: string) => update(index, { url: v })"
      />
      <a-input
        :value="row.code"
        placeholder="提取码（选填）"
        style="width: 130px"
        @update:value="(v: string) => update(index, { code: v })"
      />
      <a-select
        :value="row.accessType"
        :options="accessOptions"
        style="width: 128px"
        @change="(v: string) => update(index, { accessType: v })"
      />
      <a-button type="text" danger @click="remove(index)">
        <DeleteOutlined />
      </a-button>
    </div>
    <a-button v-if="modelValue.length < 5" type="dashed" block @click="add">
      <PlusOutlined />
      添加网盘链接（最多 5 个）
    </a-button>
    <p class="tip">网盘地址与提取码会加密保存，详情页只展示“需解锁”，用户解锁后才返回明文。</p>
  </div>
</template>

<style scoped>
.pan-editor {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.pan-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.tip {
  margin: 0;
  color: #94a3b8;
  font-size: 12px;
  line-height: 1.6;
}
</style>
