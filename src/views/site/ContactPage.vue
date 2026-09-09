<script setup lang="ts">
import StaticDoc from '@/components/StaticDoc.vue'
</script>

<template>
  <StaticDoc title="联系我们" updated="2026-09-09">
    <p>有产品建议、合作意向或隐私/账号问题，欢迎通过以下方式联系。</p>
    <h2>在线渠道</h2>
    <ul>
      <li>
        GitHub：
        <a href="https://github.com/jiangshang-dev" target="_blank" rel="noopener noreferrer">
          https://github.com/jiangshang-dev
        </a>
      </li>
      <li>
        个人简历 / 作品集：
        <a href="https://alibabap8developer.github.io/myblog/" target="_blank" rel="noopener noreferrer">
          https://alibabap8developer.github.io/myblog/
        </a>
      </li>
      <li><router-link to="/download">鸿蒙 App 下载页</router-link></li>
    </ul>
    <h2>反馈建议</h2>
    <p>请尽量说明使用端（网站 / 鸿蒙）、账号昵称、问题复现步骤与截图，便于我们更快处理。</p>
  </StaticDoc>
</template>
