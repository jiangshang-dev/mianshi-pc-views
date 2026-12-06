<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { message, Modal } from 'ant-design-vue'
import { PlusOutlined } from '@ant-design/icons-vue'
import { spaceApi } from '@/api'
import type { SpaceMemberPlan, SpaceMemberSetting } from '@/types/models'

const router = useRouter()
const setting = ref<SpaceMemberSetting | null>(null)
const loading = ref(true)
const switchLoading = ref(false)
const modalOpen = ref(false)
const saving = ref(false)
const editingId = ref('')

const form = reactive({
  name: '',
  subtitle: '',
  durationDays: 30,
  priceYuan: 9.9,
  originalYuan: undefined as number | undefined,
  benefits: '',
  sortNo: 0,
  status: 1,
})

async function load() {
  loading.value = true
  try {
    setting.value = await spaceApi.memberPlans()
  } catch (e) {
    message.error((e as Error).message || '加载失败')
  } finally {
    loading.value = false
  }
}

async function toggleEnabled(value: boolean | string | number) {
  switchLoading.value = true
  try {
    setting.value = await spaceApi.setMemberEnabled(value ? 1 : 0)
    message.success(value ? '已开启空间会员' : '已关闭空间会员')
  } catch (e) {
    message.error((e as Error).message || '操作失败')
    await load()
  } finally {
    switchLoading.value = false
  }
}

function resetForm() {
  editingId.value = ''
  form.name = ''
  form.subtitle = ''
  form.durationDays = 30
  form.priceYuan = 9.9
  form.originalYuan = undefined
  form.benefits = ''
  form.sortNo = 0
  form.status = 1
}

function openAdd() {
  resetForm()
  modalOpen.value = true
}

function openEdit(plan: SpaceMemberPlan) {
  editingId.value = plan.id
  form.name = plan.name
  form.subtitle = plan.subtitle || ''
  form.durationDays = plan.durationDays
  form.priceYuan = (plan.priceFen || 0) / 100
  form.originalYuan = plan.originalPriceFen ? plan.originalPriceFen / 100 : undefined
  form.benefits = plan.benefits || ''
  form.sortNo = plan.sortNo || 0
  form.status = plan.status ?? 1
  modalOpen.value = true
}

async function save() {
  if (!form.name.trim()) return message.warning('请填写套餐名称')
  if (!form.durationDays || form.durationDays <= 0) return message.warning('请填写有效天数')
  saving.value = true
  try {
    setting.value = await spaceApi.saveMemberPlan({
      id: editingId.value || undefined,
      name: form.name.trim(),
      subtitle: form.subtitle.trim(),
      durationDays: form.durationDays,
      priceFen: Math.round((form.priceYuan || 0) * 100),
      originalPriceFen: form.originalYuan ? Math.round(form.originalYuan * 100) : undefined,
      benefits: form.benefits.trim(),
      sortNo: form.sortNo,
      status: form.status,
    })
    modalOpen.value = false
    message.success('已保存')
  } catch (e) {
    message.error((e as Error).message || '保存失败')
  } finally {
    saving.value = false
  }
}

function remove(plan: SpaceMemberPlan) {
  Modal.confirm({
    title: '删除套餐',
    content: `确定删除「${plan.name}」吗？`,
    okText: '删除',
    okType: 'danger',
    cancelText: '取消',
    onOk: async () => {
      try {
        setting.value = await spaceApi.deleteMemberPlan(plan.id)
        message.success('已删除')
      } catch (e) {
        message.error((e as Error).message || '删除失败')
      }
    },
  })
}

function onStatusChange(value: boolean | string | number) {
  form.status = value ? 1 : 0
}

function priceText(fen?: number) {
  return `¥${((fen || 0) / 100).toFixed(2)}`
}

onMounted(load)
</script>

<template>
  <div class="page-wrap member-page">
    <div class="ms-card box">
      <div class="hd">
        <div>
          <h1>空间会员</h1>
          <p>设置你专属空间的会员套餐价格，粉丝开通后可阅读你的会员专享内容。</p>
        </div>
        <a-button @click="router.push('/profile')">返回个人中心</a-button>
      </div>

      <a-spin :spinning="loading">
        <div class="enable-row">
          <div>
            <b>开启空间会员</b>
            <span>开启后，你发布的「空间会员」内容才可被购买</span>
          </div>
          <a-switch
            :checked="setting?.memberEnabled === 1"
            :loading="switchLoading"
            checked-children="已开启"
            un-checked-children="已关闭"
            @change="toggleEnabled"
          />
        </div>

        <div class="list-hd">
          <h2>会员套餐</h2>
          <a-button type="primary" @click="openAdd">
            <PlusOutlined /> 新增套餐
          </a-button>
        </div>

        <div v-if="!setting?.plans?.length" class="empty">还没有套餐，点击「新增套餐」设置价格</div>
        <div v-else class="plans">
          <div v-for="plan in setting?.plans || []" :key="plan.id" class="plan">
            <div class="plan-top">
              <b>{{ plan.name }}</b>
              <a-tag :color="plan.status === 1 ? 'green' : 'default'">
                {{ plan.status === 1 ? '在售' : '停售' }}
              </a-tag>
            </div>
            <p v-if="plan.subtitle" class="subtitle">{{ plan.subtitle }}</p>
            <div class="price">
              <em>{{ priceText(plan.priceFen) }}</em>
              <span v-if="plan.originalPriceFen" class="origin">{{ priceText(plan.originalPriceFen) }}</span>
              <span class="days">/ {{ plan.durationDays }} 天</span>
            </div>
            <p v-if="plan.benefits" class="benefits">{{ plan.benefits }}</p>
            <div class="plan-ops">
              <a-button size="small" @click="openEdit(plan)">编辑</a-button>
              <a-button size="small" danger @click="remove(plan)">删除</a-button>
            </div>
          </div>
        </div>
      </a-spin>
    </div>

    <a-modal v-model:open="modalOpen" :title="editingId ? '编辑套餐' : '新增套餐'" :confirm-loading="saving" @ok="save">
      <a-form layout="vertical">
        <a-form-item label="套餐名称" required>
          <a-input v-model:value="form.name" maxlength="64" placeholder="如：月度会员" />
        </a-form-item>
        <a-form-item label="副标题">
          <a-input v-model:value="form.subtitle" maxlength="255" placeholder="如：抢先看、专属问答" />
        </a-form-item>
        <a-row :gutter="12">
          <a-col :span="12">
            <a-form-item label="有效天数" required>
              <a-input-number v-model:value="form.durationDays" :min="1" :max="3650" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="价格（元）" required>
              <a-input-number v-model:value="form.priceYuan" :min="0" :precision="2" style="width: 100%" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-row :gutter="12">
          <a-col :span="12">
            <a-form-item label="划线原价（元）">
              <a-input-number v-model:value="form.originalYuan" :min="0" :precision="2" style="width: 100%" />
            </a-form-item>
          </a-col>
          <a-col :span="12">
            <a-form-item label="排序">
              <a-input-number v-model:value="form.sortNo" :min="0" style="width: 100%" />
            </a-form-item>
          </a-col>
        </a-row>
        <a-form-item label="会员权益">
          <a-textarea v-model:value="form.benefits" :rows="3" maxlength="2000" placeholder="每行一条权益说明" />
        </a-form-item>
        <a-form-item label="状态">
          <a-switch :checked="form.status === 1" checked-children="在售" un-checked-children="停售" @change="onStatusChange" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<style scoped>
.member-page { padding: 24px 0 48px; }
.box { padding: 24px 28px 32px; }
.hd { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 18px; }
.hd h1 { margin: 0; font-size: 22px; color: #0f172a; }
.hd p { margin: 6px 0 0; font-size: 13px; color: #94a3b8; }
.enable-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 18px;
  border-radius: 10px;
  background: #f5f9ff;
  border: 1px solid #e3efff;
}
.enable-row b { display: block; font-size: 14px; color: #1f2d3d; }
.enable-row span { font-size: 12px; color: #94a3b8; }
.list-hd { display: flex; align-items: center; justify-content: space-between; margin: 24px 0 14px; }
.list-hd h2 { margin: 0; font-size: 16px; color: #0f172a; }
.empty {
  padding: 50px 0;
  text-align: center;
  color: #94a3b8;
  border: 1px dashed #e2e8f0;
  border-radius: 10px;
}
.plans { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 16px; }
.plan {
  border: 1px solid #eef2f7;
  border-radius: 12px;
  padding: 16px;
  background: #fff;
  transition: border-color 0.18s ease, box-shadow 0.18s ease;
}
.plan:hover { border-color: #cfe2ff; box-shadow: 0 6px 18px rgba(30, 128, 255, 0.06); }
.plan-top { display: flex; align-items: center; justify-content: space-between; }
.plan-top b { font-size: 15px; color: #0f172a; }
.subtitle { margin: 6px 0 0; font-size: 12px; color: #94a3b8; }
.price { display: flex; align-items: baseline; gap: 6px; margin: 10px 0 6px; }
.price em { font-style: normal; font-size: 22px; font-weight: 700; color: #f56c2d; }
.price .origin { font-size: 12px; color: #b0bccd; text-decoration: line-through; }
.price .days { font-size: 12px; color: #94a3b8; }
.benefits { margin: 0 0 10px; font-size: 12px; color: #64748b; line-height: 1.6; white-space: pre-wrap; }
.plan-ops { display: flex; gap: 8px; }
</style>
