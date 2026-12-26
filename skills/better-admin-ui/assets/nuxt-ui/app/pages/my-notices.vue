<script setup lang="ts">
import {
  reminders,
  readAllNotifications
} from '@/features/notice/notification-api'
import { queryClient } from '@/lib/query-client'

const { t } = useI18n()
async function markAll() {
  await readAllNotifications()
  await queryClient.invalidateQueries({ queryKey: ['notifications'] })
}
</script>

<template>
  <div class="p-4 sm:p-6">
    <UCard>
      <template #header>
        <div class="flex items-center justify-between gap-2">
          <h1 class="font-semibold">
            {{ t('layout.user.myNotices') }}
          </h1>
          <UButton
            variant="outline"
            :label="t('layout.header.readAll')"
            :disabled="reminders.every(item => item.readAt)"
            @click="markAll"
          />
        </div>
      </template>
      <div
        v-for="item in reminders"
        :key="item.id"
        class="flex items-center gap-3 py-2"
      >
        <UChip :show="!item.readAt">
          <UIcon name="i-lucide-bell" />
        </UChip>
        <UButton
          :label="item.title"
          :to="item.link ?? '/tasks'"
          color="neutral"
          variant="link"
        />
        <span class="text-muted text-sm">{{ item.content }}</span>
      </div>
    </UCard>
  </div>
</template>
