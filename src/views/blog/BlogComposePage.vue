<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import { MdEditor } from 'md-editor-v3'
import { blogApi, spaceApi, uploadFile } from '@/api'
import PanLinkEditor from '@/components/common/PanLinkEditor.vue'
import type { BlogCategory, PanLinkInput, SpaceMemberPlan } from '@/types/models'
import { fileUrl } from '@/utils/format'

const route = useRoute()
const router = useRouter()
const cats = ref<BlogCategory[]>([])
const submitting = ref(false)
const loading = ref(false)
const panTouched = ref(false)
const existingPanCount = ref(0)
const form = reactive({
  id: '',
  categoryId: '',
  title: '',
  summary: '',
  coverUrl: '',
  content: '',
  accessType: 'FREE',
  payPoints: 10,
  spacePlanIds: [] as string[],
  panLinks: [] as PanLinkInput[],
})

const myPlans = ref<SpaceMemberPlan[]>([])

const planOptions = computed(() => myPlans.value.map((plan) => ({ label: plan.name, value: plan.id })))

async function loadMyPlans() {
  try {
    const setting = await spaceApi.memberPlans()
    myPlans.value = setting?.plans || []
  } catch {
    myPlans.value = []
  }
}

const coverPreview = computed(() => fileUrl(form.coverUrl))

onMounted(async () => {
  loading.value = true
  try {
    cats.value = await blogApi.categories()
    void loadMyPlans()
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
        accessType: mine.accessType || 'FREE',
        payPoints: mine.payPoints || 10,
        spacePlanIds: (mine.spacePlanIds || '').split(',').filter(Boolean),
      })
      existingPanCount.value = mine.panLinks?.length || 0
    }
  } catch (e) {
    message.error((e as Error).message || '加载失败')
  } finally {
    loading.value = false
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

function clearCover() {
  form.coverUrl = ''
}

async function submit() {
  if (!form.title.trim()) return message.warning('请填写标题')
  if (!form.categoryId) return message.warning('请选择分类')
  if (form.content.trim().length < 20) return message.warning('正文至少 20 字')
  if (form.accessType === 'PAID' && (!form.payPoints || form.payPoints <= 0)) {
    return message.warning('请设置付费阅读所需积分')
  }
  if (form.accessType === 'SPACE_VIP' && !myPlans.value.length) {
    return message.warning('你还没有空间会员套餐，请先到「个人中心 → 空间会员定价」创建套餐')
  }
  submitting.value = true
  try {
    await blogApi.submit({
      id: form.id || undefined,
      categoryId: form.categoryId,
      title: form.title.trim(),
      summary: form.summary.trim(),
      coverUrl: form.coverUrl,
      content: form.content,
      accessType: form.accessType,
      payPoints: form.accessType === 'PAID' ? form.payPoints : 0,
      spacePlanIds: form.accessType === 'SPACE_VIP' ? form.spacePlanIds.join(',') : '',
      panLinks: panTouched.value ? form.panLinks : undefined,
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
      <div class="hd">
        <div>
          <h1>{{ form.id ? '编辑专栏' : '发布专栏' }}</h1>
          <p>支持 Markdown 写作，流程与管理后台一致；提交后需人工审核上架。</p>
        </div>
        <a-button @click="router.push('/column')">返回专栏</a-button>
      </div>

      <a-alert
        type="info"
        show-icon
        message="用户投稿需要人工审核"
        description="审核通过后，专栏会同时出现在鸿蒙 App 与本网站。驳回后可在个人中心修改再次提交。"
        style="margin-bottom: 20px"
      />

      <a-spin :spinning="loading">
        <a-form layout="vertical" class="form">
          <div class="grid">
            <a-form-item label="标题" required>
              <a-input v-model:value="form.title" maxlength="80" show-count placeholder="请输入专栏标题" />
            </a-form-item>
            <a-form-item label="分类" required>
              <a-select
                v-model:value="form.categoryId"
                placeholder="选择分类"
                :options="cats.map((c) => ({ label: c.name, value: c.id }))"
              />
            </a-form-item>
          </div>

          <a-form-item label="摘要">
            <a-textarea
              v-model:value="form.summary"
              :rows="2"
              maxlength="200"
              show-count
              placeholder="一句话介绍专栏内容（选填）"
            />
          </a-form-item>

          <a-form-item label="封面">
            <div class="cover-row">
              <a-upload :show-upload-list="false" :before-upload="onUpload" accept="image/*">
                <a-button>上传封面</a-button>
              </a-upload>
              <a-button v-if="form.coverUrl" type="link" danger @click="clearCover">移除</a-button>
            </div>
            <div v-if="coverPreview" class="cover-preview" :style="{ backgroundImage: `url(${coverPreview})` }" />
          </a-form-item>

          <a-form-item label="阅读权限">
            <div class="access-row">
              <a-radio-group v-model:value="form.accessType">
                <a-radio value="FREE">免费</a-radio>
                <a-radio value="PLATFORM_VIP">平台会员</a-radio>
                <a-radio value="SPACE_VIP">空间会员</a-radio>
                <a-radio value="PAID">收费（积分）</a-radio>
              </a-radio-group>
              <div v-if="form.accessType === 'PAID'" class="points-input">
                <span>解锁需</span>
                <a-input-number v-model:value="form.payPoints" :min="1" :max="100000" style="width: 110px" />
                <span>积分</span>
              </div>
              <div v-if="form.accessType === 'SPACE_VIP'" class="points-input plan-select">
                <span>可读套餐</span>
                <a-select
                  v-model:value="form.spacePlanIds"
                  mode="multiple"
                  allow-clear
                  style="min-width: 260px"
                  :options="planOptions"
                  placeholder="不选表示你的任意套餐都可读"
                  :not-found-content="'还没有套餐，请先到「个人中心 → 空间会员定价」创建'"
                />
              </div>
            </div>
            <div class="access-tip">
              免费：所有人可读；平台会员：需开通平台会员；空间会员：仅开通你空间会员的粉丝可读，可指定套餐；收费：读者用积分解锁全文。
            </div>
          </a-form-item>

          <a-form-item label="网盘资源（选填）">
            <div v-if="existingPanCount && !panTouched" class="pan-existing">
              <span>已配置 {{ existingPanCount }} 个网盘链接，重新配置会覆盖原有链接。</span>
              <a-button size="small" @click="panTouched = true">重新配置</a-button>
            </div>
            <PanLinkEditor
              v-else
              v-model="form.panLinks"
              @update:model-value="panTouched = true"
            />
          </a-form-item>

          <a-form-item label="正文（Markdown）" required>
            <MdEditor
              v-model="form.content"
              language="zh-CN"
              preview-theme="default"
              :toolbars-exclude="['github', 'htmlPreview', 'save']"
              :on-upload-img="onUploadImg"
              style="min-height: 480px"
              placeholder="用 Markdown 撰写正文，支持标题、列表、代码块、图片等…"
            />
          </a-form-item>

          <div class="ft">
            <a-button size="large" @click="router.push('/profile')">取消</a-button>
            <a-button type="primary" size="large" :loading="submitting" @click="submit">
              提交审核
            </a-button>
          </div>
        </a-form>
      </a-spin>
    </div>
  </div>
</template>

<style scoped lang="scss">
.box {
  padding: 24px 28px 36px;
  margin: 24px 0 40px;
}
.access-row { display: flex; align-items: center; flex-wrap: wrap; gap: 16px; }
.points-input { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #5a6b82; }
.access-tip { margin-top: 6px; font-size: 12px; color: #94a3b8; }
.hd {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
  h1 {
    margin: 0;
    font-size: 24px;
    font-weight: 750;
    color: #0f172a;
  }
  p {
    margin: 6px 0 0;
    color: #64748b;
    font-size: 14px;
  }
}
.grid {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 0 16px;
}
.cover-row {
  display: flex;
  align-items: center;
  gap: 4px;
}
.cover-preview {
  margin-top: 12px;
  width: 220px;
  height: 124px;
  border-radius: 12px;
  background: #f1f5f9 center/cover no-repeat;
  border: 1px solid #e8eef5;
}
.pan-existing {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #64748b;
  font-size: 13px;
}
.ft {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 8px;
}
@media (max-width: 768px) {
  .grid {
    grid-template-columns: 1fr;
  }
  .hd {
    flex-direction: column;
  }
}
</style>
