<script setup lang="ts">
import { useAuthStore } from '@/stores/auth-store'

definePageMeta({ layout: 'auth' })
const auth = useAuthStore()
const { locale } = useI18n()
</script>

<template>
  <UPageCard
    class="sign-in-card w-full max-w-sm rounded-3xl shadow-sm backdrop-blur sm:max-w-md"
    variant="outline"
  >
    <h1 class="text-highlighted text-2xl font-bold">
      澄明 CRM
    </h1>
    <UButton
      block
      to="/"
      icon="i-lucide-layout-dashboard"
      :label="locale === 'zh-CN' ? '进入工作台' : 'Open dashboard'"
      @click="auth.enter()"
    />
  </UPageCard>
</template>
