<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import {
  logs,
  methods,
  customerOf,
  followUpTime,
  customers
} from '@/features/crm/records'
import CustomerSheets from '@/features/crm/CustomerSheets.vue'
import { useCustomerActions } from '@/features/crm/use-customer-actions'

const actions = useCustomerActions()
const { locale } = useI18n()
const zh = computed(() => locale.value === 'zh-CN')
const method = shallowRef<string>()
const page = shallowRef(1)
const size = 10
const filtered = computed(() =>
  logs.filter(row => !method.value || row.method === method.value)
)
const rows = computed(() =>
  filtered.value
    .slice((page.value - 1) * size, page.value * size)
    .map(item => ({ ...item, company: customerOf(item.customer) }))
)
watch(method, () => {
  page.value = 1
})
</script>

<template>
  <div class="flex min-w-0 flex-col gap-4">
    <div class="flex flex-wrap items-center gap-2">
      <USelectMenu
        v-model="method"
        :items="methods"
        clear
        :search-input="false"
        :aria-label="zh ? '跟进方式' : 'Channel'"
        :placeholder="zh ? '跟进方式' : 'Channel'"
        class="w-36"
      />
      <UButton
        icon="i-lucide-plus"
        variant="outline"
        :disabled="!customers.length"
        :label="zh ? '写跟进' : 'Add follow-up'"
        @click="actions.follow()"
      />
    </div>
    <UCard :ui="{ body: 'divide-y divide-default p-0 sm:p-0' }">
      <UEmpty
        v-if="!rows.length"
        icon="i-lucide-inbox"
        :title="zh ? '暂无跟进记录' : 'No follow-ups'"
        variant="naked"
      />
      <div
        v-for="row in rows"
        :key="row.id"
        class="flex flex-col items-start gap-1 p-4"
      >
        <div class="flex w-full flex-wrap items-center gap-2">
          <UButton
            v-if="row.company"
            class="p-0"
            variant="link"
            :label="row.company.name"
            @click="actions.detail(row.company)"
          />
          <UBadge
            :label="row.method"
            variant="soft"
            color="neutral"
          />
          <time class="text-muted ml-auto text-xs">{{
            followUpTime(row.time)
          }}</time>
        </div>
        <p class="text-sm wrap-anywhere">
          {{ row.note }}
        </p>
      </div>
    </UCard>
    <UPagination
      v-model:page="page"
      :items-per-page="size"
      :total="filtered.length"
      :sibling-count="1"
      size="sm"
      class="self-center"
    />
    <CustomerSheets :actions="actions" />
  </div>
</template>
