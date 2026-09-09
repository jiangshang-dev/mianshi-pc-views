<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { MdEditor } from 'md-editor-v3'
import { blogApi, uploadFile } from '@/api'
import type { BlogCategory } from '@/types/models'

const route = useRoute()
const router = useRouter()
const cats = ref<BlogCategory[]>([])
const submitting = ref(false)
const form = reactive({
  id: '',
  categoryId: '',
  title: '',
  summary: '',
  coverUrl: '',
  content: '',
})

onMounted(async () => {
  cats.value = await blogApi.categories()
  const id = typeof route.query.id === 'string' ? route.query.id : ''
  if (id) {
    const mine = await blogApi.mineDetail(id)
    Object.assign(form, {
      id: mine.id,
      categoryId: mine.categoryId || '',
      title: mine.title,
      summary: mine.summary || '',
      coverUrl: mine.coverUrl || '',
      content: mine.content || '',
    })
  }
})

async function onUploadImg(files: File[], callback: (urls: string[]) => void) {
  const urls: string[] = []
  for (const file of files) urls.push(await uploadFile(file, 'blog'))
  callback(urls)
}

async function onUpload(file: File) {
  try {
    form.coverUrl = await uploadFile(file, 'blog')
    message.success('封面已上传')
  } catch (e) {
    message.error((e as Error).message)
  }
  return false
}

async function submit() {
  if (!form.title.trim() || !form.categoryId || form.content.trim().length < 20) {
    return message.warning('请完整填写标题、分类和正文')
  }
  submitting.value = true
  try {
    await blogApi.submit({
      id: form.id || undefined,
      categoryId: form.categoryId,
      title: form.title.trim(),
      summary: form.summary,
      coverUrl: form.coverUrl,
      content: form.content,
    })
    message.success('已提交，等待人工审核。通过后会在 App 和网站展示')
    router.push('/profile')
  } catch (e) {
    message.error((e as Error).message)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="page-wrap">
    <div class="ms-card box">
      <h1>{{ form.id ? '编辑专栏' : '发布专栏' }}</h1>
      <a-alert
        type="info"
        show-icon
        message="用户投稿需要人工审核"
        description="审核通过后，专栏会同时出现在鸿蒙 App 与本网站。驳回后可在个人中心修改再次提交。"
        style="margin-bottom: 20px"
      />
      <a-form layout="vertical">
        <a-form-item label="标题" required>
          <a-input v-model:value="form.title" maxlength="80" show-count />
        </a-form-item>
        <a-form-item label="分类" required>
          <a-select v-model:value="form.categoryId" :options="cats.map(c => ({ label: c.name, value: c.id }))" />
        </a-form-item>
        <a-form-item label="摘要">
          <a-textarea v-model:value="form.summary" :rows="2" />
        </a-form-item>
        <a-form-item label="封面">
          <a-upload :show-upload-list="false" :before-upload="onUpload" accept="image/*">
            <a-button>上传封面</a-button>
          </a-upload>
          <div v-if="form.coverUrl" class="cover">{{ form.coverUrl }}</div>
        </a-form-item>
        <a-form-item label="正文（Markdown）" required>
          <MdEditor v-model="form.content" language="zh-CN" :on-upload-img="onUploadImg" />
        </a-form-item>
        <a-button type="primary" size="large" :loading="submitting" @click="submit">提交审核</a-button>
      </a-form>
    </div>
  </div>
</template>

<style scoped>
.box { padding: 24px 28px 36px; }
.cover { margin-top: 8px; color: #6b7280; word-break: break-all; }
</style>
