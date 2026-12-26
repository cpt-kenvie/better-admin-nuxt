<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import type { TableColumn } from '@nuxt/ui'
import { customerOf, deals, dealStages } from '@/features/crm/records'
import { useCustomerActions } from '@/features/crm/use-customer-actions'
import CustomerSheets from '@/features/crm/CustomerSheets.vue'

const actions = useCustomerActions()
const { locale } = useI18n()
const zh = computed(() => locale.value === 'zh-CN')
const stage = shallowRef<string>()
const rows = computed(() =>
  deals
    .filter(row => !stage.value || row.stage === stage.value)
    .map(item => ({ ...item, company: customerOf(item.customer) }))
)
type Deal = (typeof rows.value)[number]
const columns = computed<TableColumn<Deal>[]>(() => [
  { accessorKey: 'company', header: zh.value ? '客户名称' : 'Company' },
  { accessorKey: 'title', header: zh.value ? '商机名称' : 'Opportunity' },
  { accessorKey: 'stage', header: zh.value ? '商机阶段' : 'Stage' },
  { accessorKey: 'amount', header: zh.value ? '金额' : 'Value' },
  {
    id: 'owner',
    header: zh.value ? '负责人' : 'Owner',
    cell: ({ row }) => row.original.company?.owner
  }
])
const total = computed(() =>
  rows.value.reduce((sum, item) => sum + item.amount, 0)
)
</script>

<template>
  <div class="flex min-w-0 flex-col gap-4">
    <div class="flex flex-wrap items-center gap-3">
      <USelectMenu
        v-model="stage"
        :items="dealStages"
        clear
        :search-input="false"
        :placeholder="zh ? '全部阶段' : 'All stages'"
        :aria-label="zh ? '商机阶段' : 'Stage'"
        class="w-40"
      />
      <span class="text-muted text-sm">{{ zh ? '合计' : 'Total' }} ¥{{ total.toLocaleString('zh-CN') }}</span>
    </div>
    <UTable
      :data="rows"
      :columns="columns"
      sticky
      :ui="{ thead: '[&>tr]:bg-elevated/50 [&>tr]:after:content-none' }"
    >
      <template #company-cell="{ row }">
        <UButton
          v-if="row.original.company"
          variant="link"
          class="px-0"
          :label="row.original.company.name"
          @click="actions.detail(row.original.company)"
        />
      </template>
      <template #stage-cell="{ row }">
        <UBadge
          :label="row.original.stage"
          :color="row.original.stage === '已赢单' ? 'success' : 'info'"
          variant="soft"
        />
      </template>
      <template #amount-cell="{ row }">
        ¥{{ row.original.amount.toLocaleString('zh-CN') }}
      </template>
    </UTable>
    <CustomerSheets :actions="actions" />
  </div>
</template>
