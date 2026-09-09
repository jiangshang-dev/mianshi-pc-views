<script setup lang="ts">
import { App as AApp, ConfigProvider } from 'ant-design-vue'
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import dayjs from 'dayjs'
import 'dayjs/locale/zh-cn'

dayjs.locale('zh-cn')

const theme = {
  token: {
    colorPrimary: '#FFB800',
    colorPrimaryHover: '#FFA800',
    colorPrimaryActive: '#F59E0B',
    colorLink: '#1677FF',
    colorText: '#172033',
    colorTextSecondary: '#475569',
    colorBorder: '#E9ECF1',
    borderRadius: 10,
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Arial, sans-serif',
  },
}
</script>

<template>
  <ConfigProvider :locale="zhCN" :theme="theme">
    <AApp>
      <router-view />
    </AApp>
  </ConfigProvider>
</template>
