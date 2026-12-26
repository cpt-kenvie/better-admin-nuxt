<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { tasks, customerOf, day } from '@/features/crm/records'
import { queryClient } from '@/lib/query-client'
import { STATS_OVERVIEW_QUERY_KEY } from '@/features/dashboard/stats-api'
import { useCustomerActions } from '@/features/crm/use-customer-actions'
import CustomerSheets from '@/features/crm/CustomerSheets.vue'

const actions = useCustomerActions()
const { locale } = useI18n()
const zh = computed(() => locale.value === 'zh-CN')
const pending = shallowRef(false)
const visible = computed(() =>
  tasks
    .filter(t => !pending.value || !t.done)
    .map(item => ({ item, company: customerOf(item.customer) }))
)
function updated() {
  void queryClient.invalidateQueries({ queryKey: STATS_OVERVIEW_QUERY_KEY })
}
</script>

<template>
  <UCard :ui="{ body: 'divide-y divide-default py-0 sm:py-0' }">
    <template #header>
      <div class="flex items-center justify-between gap-3">
        <h1 class="font-semibold">
          {{ zh ? '我的待办' : 'My tasks' }}
        </h1>
        <USwitch
          v-model="pending"
          :label="zh ? '只看未完成' : 'Pending only'"
        />
      </div>
    </template>
    <UEmpty
      v-if="!visible.length"
      icon="i-lucide-list-checks"
      :title="zh ? '暂无待办' : 'No pending tasks'"
      variant="naked"
    />
    <div
      v-for="{ item, company } in visible"
      :key="item.customer"
      class="flex flex-wrap items-center gap-3 py-4"
    >
      <UCheckbox
        v-model="item.done"
        :label="item.title"
        :class="item.done ? 'line-through opacity-65' : ''"
        @update:model-value="updated"
      />
      <UButton
        v-if="company"
        variant="link"
        color="neutral"
        :label="company.name"
        @click="actions.detail(company)"
      />
      <UBadge
        :label="
          item.done
            ? zh
              ? '已完成'
              : 'Done'
            : company?.followUp === day(0)
              ? zh
                ? '今天'
                : 'Today'
              : company?.followUp || '—'
        "
        :color="item.done ? 'success' : 'warning'"
        variant="soft"
        class="ml-auto"
      />
    </div>
    <CustomerSheets :actions="actions" />
  </UCard>
</template>
