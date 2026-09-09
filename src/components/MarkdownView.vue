<script setup lang="ts">
import MarkdownIt from 'markdown-it'
import hljs from 'highlight.js'
import { computed } from 'vue'
import 'highlight.js/styles/github.css'

const props = defineProps<{ content?: string }>()

const md = new MarkdownIt({
  html: true,
  linkify: true,
  breaks: true,
  highlight(str: string, lang: string): string {
    if (lang && hljs.getLanguage(lang)) {
      return `<pre><code class="hljs">${hljs.highlight(str, { language: lang }).value}</code></pre>`
    }
    return `<pre><code class="hljs">${MarkdownIt().utils.escapeHtml(str)}</code></pre>`
  },
})

const html = computed(() => md.render(props.content || ''))
</script>

<template>
  <div class="md-body" v-html="html" />
</template>
