<script setup lang="ts">
import QuestionSearchItem from './QuestionSearchItem.vue'
import BookSearchItem from './BookSearchItem.vue'
import ColumnSearchItem from './ColumnSearchItem.vue'
import PostSearchItem from './PostSearchItem.vue'
import type { SearchResultItem } from '@/types/search'

defineProps<{ item: SearchResultItem; keyword: string }>()
</script>

<template>
  <QuestionSearchItem v-if="item.type === 'question'" :item="item" :keyword="keyword" />
  <BookSearchItem v-else-if="item.type === 'book'" :item="item" :keyword="keyword" />
  <ColumnSearchItem v-else-if="item.type === 'column'" :item="item" :keyword="keyword" />
  <PostSearchItem v-else :item="item" :keyword="keyword" />
</template>
