<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import { message } from 'ant-design-vue'
import { contentReportApi } from '@/api'

const props = defineProps<{
  open: boolean
  targetType: string
  targetId: string
  targetTitle?: string
}>()

const emit = defineEmits<{ 'update:open': [boolean] }>()

const types = [
  { key: '垃圾广告', label: '垃圾广告' },
  { key: '色情低俗', label: '色情低俗' },
  { key: '辱骂攻击', label: '辱骂攻击' },
  { key: '违法违规', label: '违法违规' },
  { key: '其他', label: '其他' },
]

const form = reactive({
  reportType: '垃圾广告',
  content: '',
})
const submitting = ref(false)

watch(
  () => props.open,
  (v) => {
    if (v) {
      form.reportType = '垃圾广告'
      form.content = ''
    }
  },
)

function close() {
  emit('update:open', false)
}

async function submit() {
  if (!props.targetId) return
  submitting.value = true
  try {
    await contentReportApi.submit({
      targetType: props.targetType,
      targetId: props.targetId,
      targetTitle: props.targetTitle || '',
      reportType: form.reportType,
      content: form.content.trim(),
    })
    message.success('举报已提交')
    close()
  } catch (e) {
    message.error((e as Error).message || '提交失败')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <a-modal
    :open="open"
    title="内容举报"
    ok-text="提交"
    cancel-text="取消"
    :confirm-loading="submitting"
    destroy-on-close
    @ok="submit"
    @cancel="close"
  >
    <div class="report">
      <div class="label">举报对象</div>
      <div class="target">{{ targetTitle || '内容举报' }}</div>
      <div class="label">举报类型</div>
      <div class="types">
        <button
          v-for="item in types"
          :key="item.key"
          type="button"
          :class="{ on: form.reportType === item.key }"
          @click="form.reportType = item.key"
        >
          {{ item.label }}
        </button>
      </div>
      <div class="label">补充说明</div>
      <a-textarea v-model:value="form.content" :rows="4" placeholder="可选，补充具体原因" />
    </div>
  </a-modal>
</template>

<style scoped>
.report { display: flex; flex-direction: column; gap: 10px; }
.label { font-size: 13px; color: var(--text-muted); }
.target {
  padding: 12px;
  border-radius: 10px;
  background: var(--bg-page);
  color: var(--text-main);
  word-break: break-word;
}
.types { display: flex; flex-wrap: wrap; gap: 8px; }
.types button {
  border: 0;
  height: 32px;
  padding: 0 12px;
  border-radius: 16px;
  background: #F3F4F6;
  color: #64748B;
  cursor: pointer;
  font: inherit;
}
.types button.on {
  background: var(--primary);
  color: #172033;
  font-weight: 600;
}
</style>
