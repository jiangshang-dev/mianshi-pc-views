<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import PageHero from '@/components/common/PageHero.vue'
import PanLinkEditor from '@/components/common/PanLinkEditor.vue'
import { forumApi } from '@/api'
import type { ForumCategory, PanLinkInput } from '@/types/models'

const route = useRoute()
const router = useRouter()
const boards = ref<ForumCategory[]>([])
const submitting = ref(false)
const form = reactive({
  categoryId: '',
  title: '',
  content: '',
  panLinks: [] as PanLinkInput[],
})

onMounted(async () => {
  boards.value = await forumApi.categories().catch(() => [] as ForumCategory[])
  const fromQuery = typeof route.query.categoryId === 'string' ? route.query.categoryId : ''
  if (fromQuery) {
    form.categoryId = fromQuery
  } else if (boards.value.length) {
    form.categoryId = boards.value[0].id
  }
})

async function submit() {
  if (!form.categoryId) return message.warning('请选择板块')
  if (!form.content.trim()) return message.warning('请填写帖子内容')
  submitting.value = true
  try {
    await forumApi.create({
      categoryId: form.categoryId,
      title: form.title.trim(),
      content: form.content.trim(),
      panLinks: form.panLinks.filter((x) => x.url.trim()),
    })
    message.success('发布成功，审核通过后展示')
    router.push('/forum')
  } catch (e) {
    message.error((e as Error).message)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="forum-publish">
    <PageHero title="发布帖子" subtitle="分享技术见解，链接更多优秀的开发者">
      <template #search>
        <div class="hero-actions">
          <button type="button" class="ghost" @click="router.push('/forum')">返回广场</button>
        </div>
      </template>
    </PageHero>

    <div class="page-wrap body">
      <div class="panel">
        <a-form layout="vertical">
          <a-form-item label="板块" required>
            <a-select
              v-model:value="form.categoryId"
              placeholder="选择板块"
              :options="boards.map((b) => ({ label: b.name, value: b.id }))"
            />
          </a-form-item>
          <a-form-item label="标题">
            <a-input v-model:value="form.title" maxlength="80" show-count placeholder="选填，默认取正文前 30 字" />
          </a-form-item>
          <a-form-item label="内容" required>
            <a-textarea
              v-model:value="form.content"
              :rows="12"
              maxlength="4000"
              show-count
              placeholder="支持 Markdown，审核通过后展示"
            />
          </a-form-item>
          <a-form-item label="网盘资源（选填）">
            <PanLinkEditor v-model="form.panLinks" />
          </a-form-item>
          <div class="ft">
            <a-button size="large" @click="router.push('/forum')">取消</a-button>
            <a-button type="primary" size="large" :loading="submitting" @click="submit">提交审核</a-button>
          </div>
        </a-form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.forum-publish {
  background: #f3f5f8;
  min-height: 60vh;
}
.body {
  padding: 20px 0 48px;
}
.panel {
  background: #fff;
  border: 1px solid #e6ebf2;
  border-radius: 8px;
  padding: 24px 28px 32px;
  max-width: 860px;
  margin: 0 auto;
}
.ft {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 8px;
}
.hero-actions .ghost {
  height: 36px;
  padding: 0 18px;
  border: 1px solid #dbe4f0;
  border-radius: 4px;
  background: #fff;
  color: #5a6b82;
  cursor: pointer;
}
.hero-actions .ghost:hover {
  border-color: #1e80ff;
  color: #1e80ff;
}
</style>
