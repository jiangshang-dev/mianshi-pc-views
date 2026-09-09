<script setup lang="ts">
import StaticDoc from '@/components/StaticDoc.vue'
</script>

<template>
  <StaticDoc title="关于我们" updated="2026-09-09">
    <p>
      码上 Offer 面向求职与面试备战，提供题库练习、AI 模拟面试、技术专栏、开发者广场与积分商城。
      网站与鸿蒙 App 共用同一套账号与接口，学习记录和积分可在多端同步。
    </p>
    <h2>我们在做什么</h2>
    <ul>
      <li>把刷题、模拟面试与社区讨论放在同一产品里，减少工具切换成本</li>
      <li>用积分激励日常打卡与优质内容贡献</li>
      <li>优先适配鸿蒙原生体验，并保持 PC 端可用</li>
    </ul>
    <h2>相关链接</h2>
    <ul>
      <li>
        <a href="https://github.com/jiangshang-dev" target="_blank" rel="noopener noreferrer">GitHub 首页</a>
      </li>
      <li>
        <a href="https://alibabap8developer.github.io/myblog/" target="_blank" rel="noopener noreferrer">个人简历网站</a>
      </li>
      <li><router-link to="/download">鸿蒙 App 下载</router-link></li>
    </ul>
  </StaticDoc>
</template>
