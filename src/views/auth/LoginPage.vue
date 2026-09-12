<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AuthLayout from '@/layouts/AuthLayout.vue'
import LoginForm from '@/components/auth/LoginForm.vue'
import type { AuthLoginTab } from '@/types/auth'

const route = useRoute()
const router = useRouter()

const initialTab = computed<AuthLoginTab>(() =>
  route.query.tab === 'password' ? 'password' : 'email',
)

function onSuccess() {
  const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/'
  router.replace(redirect || '/')
}
</script>

<template>
  <AuthLayout>
    <LoginForm :initial-tab="initialTab" @success="onSuccess" />
  </AuthLayout>
</template>
