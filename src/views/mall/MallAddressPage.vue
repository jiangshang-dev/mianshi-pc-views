<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { message } from 'ant-design-vue'
import { mallApi } from '@/api'
import type { MallAddress } from '@/types/models'

const list = ref<MallAddress[]>([])
const open = ref(false)
const form = reactive<MallAddress>({
  id: '',
  receiverName: '',
  receiverPhone: '',
  province: '',
  city: '',
  district: '',
  detail: '',
  isDefault: 0,
})

async function load() {
  list.value = await mallApi.addresses()
}

function edit(item?: MallAddress) {
  Object.assign(form, item || {
    id: '', receiverName: '', receiverPhone: '', province: '', city: '', district: '', detail: '', isDefault: 0,
  })
  open.value = true
}

async function save() {
  await mallApi.saveAddress({ ...form })
  message.success('已保存')
  open.value = false
  await load()
}

async function remove(id: string) {
  await mallApi.deleteAddress(id)
  message.success('已删除')
  await load()
}

onMounted(load)
</script>

<template>
  <div class="page-wrap">
    <div class="head">
      <h1>收货地址</h1>
      <a-button type="primary" @click="edit()">新增地址</a-button>
    </div>
    <div class="ms-card list">
      <div v-for="item in list" :key="item.id" class="row">
        <div>
          <b>{{ item.receiverName }} {{ item.receiverPhone }}</b>
          <p>{{ item.province }}{{ item.city }}{{ item.district }}{{ item.detail }}</p>
          <a-tag v-if="item.isDefault === 1">默认</a-tag>
        </div>
        <div>
          <a-button type="link" @click="edit(item)">编辑</a-button>
          <a-button type="link" danger @click="remove(item.id!)">删除</a-button>
        </div>
      </div>
      <div v-if="!list.length" class="empty">暂无地址</div>
    </div>
    <a-modal v-model:open="open" title="收货地址" @ok="save">
      <a-form layout="vertical">
        <a-form-item label="收货人"><a-input v-model:value="form.receiverName" /></a-form-item>
        <a-form-item label="手机号"><a-input v-model:value="form.receiverPhone" /></a-form-item>
        <a-form-item label="省"><a-input v-model:value="form.province" /></a-form-item>
        <a-form-item label="市"><a-input v-model:value="form.city" /></a-form-item>
        <a-form-item label="区"><a-input v-model:value="form.district" /></a-form-item>
        <a-form-item label="详细地址"><a-input v-model:value="form.detail" /></a-form-item>
        <a-form-item label="默认">
          <a-switch :checked="form.isDefault === 1" @change="(v: boolean) => form.isDefault = v ? 1 : 0" />
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<style scoped>
.head { display: flex; justify-content: space-between; }
.list { padding: 8px 20px; }
.row { display: flex; justify-content: space-between; padding: 16px 0; border-bottom: 1px solid #f3f4f6; }
.empty { padding: 40px 0; text-align: center; color: #9ca3af; }
</style>
