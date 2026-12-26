<script setup lang="ts">
import { useAuthStore } from '@/stores/auth-store'

const auth = useAuthStore()
const { t } = useI18n()
</script>

<template>
  <UCard class="mx-auto w-full max-w-2xl">
    <template #header>
      <h1 class="font-semibold">
        {{ t('menu.pageTitle.account') }}
      </h1>
    </template>
    <UserInfo
      :user="auth.user"
      sub="email"
    />
    <USeparator class="my-5" />
    <p class="text-sm text-muted">
      {{ auth.user.username }}
    </p>
  </UCard>
</template>
