<script setup lang="ts">
import type {
  AppColumnDef,
  AppTable
} from '@/components/data-table/table-types'
import { getCoreRowModel, useVueTable } from '@tanstack/vue-table'
import { computed, h, reactive, resolveComponent, shallowRef, watch } from 'vue'
import { useColumnSettingKey } from '@/composables/use-column-setting-key'
import DataTable from '@/components/data-table/DataTable.vue'
import DataTableBulkActions from '@/components/data-table/DataTableBulkActions.vue'
import DataTableSearchReset from '@/components/data-table/DataTableSearchReset.vue'
import DataTableToolbar from '@/components/data-table/DataTableToolbar.vue'
import UserInfo from '@/components/common/UserInfo.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import CustomerActions from './CustomerActions.vue'
import CustomerSheets from './CustomerSheets.vue'
import { useCustomerActions } from './use-customer-actions'
import { customers, owners, stages, type Customer } from './records'

const UCheckbox = resolveComponent('UCheckbox')
const UBadge = resolveComponent('UBadge')
const UButton = resolveComponent('UButton')
const { locale } = useI18n()
const zh = computed(() => locale.value === 'zh-CN')
const toast = useToast()
const actions = useCustomerActions()
const {
  edit,
  detail,
  follow,
  current,
  confirmDelete,
  remove,
  deleteOpen,
  victims
} = actions
const assignOpen = shallowRef(false)
const owner = shallowRef(owners[0])
const input = shallowRef('')
const search = shallowRef('')
const stage = shallowRef<string>()
const manager = shallowRef<string>()
const descending = shallowRef(true)
const page = reactive({ pageIndex: 0, pageSize: 10 })
const columnKey = useColumnSettingKey('/customers')

/** 只有搜索框在确认后提交。下拉筛选即时生效并清空离开本页的选中记录。 */
const filtered = computed(() =>
  customers
    .filter(
      row =>
        (!stage.value || row.stage === stage.value)
        && (!manager.value || row.owner === manager.value)
        && [row.name, row.person, row.phone].some(field =>
          field.toLowerCase().includes(search.value.toLowerCase())
        )
    )
    .sort(
      (a, b) =>
        (a.created.localeCompare(b.created) || Number(a.id) - Number(b.id))
        * (descending.value ? -1 : 1)
    )
)
const displayed = computed(() =>
  filtered.value.slice(
    page.pageIndex * page.pageSize,
    (page.pageIndex + 1) * page.pageSize
  )
)
const hasFilters = computed(() =>
  Boolean(input.value || search.value || stage.value || manager.value)
)
const statusTone = (value: string) => {
  if (value === '已签约') return 'success'
  if (value === '跟进中') return 'primary'
  if (value === '待联系') return 'warning'
  return 'neutral'
}
const columns = computed<AppColumnDef<Customer>[]>(() => [
  {
    id: 'select',
    enableHiding: false,
    enableSorting: false,
    header: ({ table: list }) =>
      h(UCheckbox, {
        'aria-label': zh.value ? '全选本页' : 'Select page',
        'modelValue': list.getIsSomePageRowsSelected()
          ? 'indeterminate'
          : list.getIsAllPageRowsSelected(),
        'onUpdate:modelValue': (value: unknown) =>
          list.toggleAllPageRowsSelected(value === true)
      }),
    cell: ({ row }) =>
      h(UCheckbox, {
        'aria-label': `选择${row.original.name}`,
        'modelValue': row.getIsSelected(),
        'onUpdate:modelValue': (value: unknown) =>
          row.toggleSelected(value === true)
      })
  },
  {
    id: 'company',
    header: () => (zh.value ? '客户名称' : 'Company'),
    cell: ({ row }) =>
      h(
        'button',
        {
          type: 'button',
          class: 'text-start cursor-pointer max-w-64 hover:text-primary',
          onClick: () => detail(row.original)
        },
        [
          h(UserInfo, {
            user: {
              displayName: row.original.name,
              avatar: null,
              username: row.original.city || row.original.name,
              email: null
            }
          })
        ]
      )
  },
  { accessorKey: 'person', header: () => (zh.value ? '联系人' : 'Contact') },
  {
    accessorKey: 'stage',
    header: () => (zh.value ? '客户状态' : 'Status'),
    cell: ({ row }) =>
      h(UBadge, {
        label: row.original.stage,
        color: statusTone(row.original.stage),
        variant: 'soft'
      })
  },
  { accessorKey: 'phone', header: () => (zh.value ? '联系电话' : 'Phone') },
  { accessorKey: 'owner', header: () => (zh.value ? '负责人' : 'Owner') },
  { accessorKey: 'source', header: () => (zh.value ? '客户来源' : 'Source') },
  {
    accessorKey: 'followUp',
    header: () => (zh.value ? '下次跟进' : 'Next follow-up'),
    cell: ({ row }) => row.original.followUp || '—'
  },
  {
    accessorKey: 'created',
    header: () =>
      h(UButton, {
        variant: 'ghost',
        color: 'neutral',
        class: '-mx-2.5',
        size: 'sm',
        label: zh.value ? '创建日期' : 'Created',
        trailingIcon: descending.value
          ? 'i-lucide-arrow-down'
          : 'i-lucide-arrow-up',
        onClick: () => {
          descending.value = !descending.value
        }
      })
  },
  {
    id: 'actions',
    enableHiding: false,
    header: () => (zh.value ? '操作' : 'Actions'),
    cell: ({ row }) =>
      h(CustomerActions, {
        onDetail: () => detail(row.original),
        onEdit: () => edit(row.original),
        onFollow: () => follow(row.original),
        onRemove: () => confirmDelete([row.original])
      })
  }
])
const table: AppTable<Customer> = useVueTable({
  get data() {
    return displayed.value
  },
  get columns() {
    return columns.value
  },
  getCoreRowModel: getCoreRowModel(),
  getRowId: row => row.id,
  manualPagination: true,
  get pageCount() {
    return Math.max(1, Math.ceil(filtered.value.length / page.pageSize))
  },
  state: {
    get pagination() {
      return page
    }
  },
  onPaginationChange: (update) => {
    const next = typeof update === 'function' ? update(page) : update
    page.pageIndex = next.pageSize !== page.pageSize ? 0 : next.pageIndex
    page.pageSize = next.pageSize
    table.resetRowSelection()
  }
})
const selected = computed(() =>
  table.getSelectedRowModel().rows.map(row => row.original)
)

function resetPage() {
  page.pageIndex = 0
  table.resetRowSelection()
}
watch([stage, manager, search, descending], resetPage)
watch(
  () => filtered.value.length,
  (count) => {
    page.pageIndex = Math.min(
      page.pageIndex,
      Math.max(0, Math.ceil(count / page.pageSize) - 1)
    )
  }
)
function reset() {
  input.value = ''
  search.value = ''
  stage.value = undefined
  manager.value = undefined
  resetPage()
}
function saved() {
  table.resetRowSelection()
  if (!current.value) {
    reset()
    descending.value = true
  }
}
function applyOwner() {
  for (const row of selected.value) row.owner = owner.value
  table.resetRowSelection()
  assignOpen.value = false
  toast.add({
    title: zh.value ? '负责人已更新' : 'Owner updated',
    color: 'success'
  })
}
function confirm() {
  remove()
  table.resetRowSelection()
}
const removal = computed(() => {
  const name
    = victims.value.length === 1
      ? victims.value[0]?.name
      : `${victims.value.length} 个客户`
  return zh.value
    ? `将删除${name}及其关联的跟进、商机和待办。此操作无法撤销。`
    : 'This action also removes the related records and cannot be undone.'
})
</script>

<template>
  <div
    class="flex w-full min-w-0 flex-col gap-4"
    :class="{ 'pb-20': selected.length }"
  >
    <DataTableToolbar
      :table="table"
      :column-setting-key="columnKey"
    >
      <UInput
        v-model="input"
        icon="i-lucide-search"
        class="w-64 max-w-full"
        :aria-label="zh ? '搜索客户' : 'Search customers'"
        :placeholder="
          zh ? '客户名称、联系人或电话' : 'Company, contact or phone'
        "
        @keyup.enter="search = input.trim()"
      />
      <USelectMenu
        v-model="stage"
        :items="stages"
        clear
        :search-input="false"
        class="w-36"
        :aria-label="zh ? '客户状态' : 'Status'"
        :placeholder="zh ? '客户状态' : 'Status'"
      />
      <USelectMenu
        v-model="manager"
        :items="owners"
        clear
        class="w-36"
        :aria-label="zh ? '负责人' : 'Owner'"
        :placeholder="zh ? '负责人' : 'Owner'"
      />
      <DataTableSearchReset
        :can-reset="hasFilters"
        @search="search = input.trim()"
        @reset="reset"
      />
      <UButton
        icon="i-lucide-plus"
        variant="outline"
        :label="zh ? '新增客户' : 'New customer'"
        @click="edit()"
      />
    </DataTableToolbar>
    <DataTable
      :table="table"
      :total="filtered.length"
    />
    <DataTableBulkActions :table="table">
      <UButton
        variant="ghost"
        size="sm"
        icon="i-lucide-arrow-right-left"
        :label="zh ? '分配负责人' : 'Assign'"
        @click="assignOpen = true"
      />
      <UButton
        variant="soft"
        size="sm"
        color="error"
        icon="i-lucide-trash-2"
        :label="zh ? '删除' : 'Delete'"
        @click="confirmDelete(selected)"
      />
    </DataTableBulkActions>
    <CustomerSheets
      :actions="actions"
      @saved="saved"
    />
    <ConfirmDialog
      v-model:open="deleteOpen"
      :title="zh ? '删除客户' : 'Delete customers'"
      :description="removal"
      :confirm-text="zh ? '确认删除' : 'Delete'"
      destructive
      @confirm="confirm"
    />
    <UModal
      v-model:open="assignOpen"
      :title="zh ? '分配负责人' : 'Assign owner'"
      :ui="{ content: 'sm:max-w-md', footer: 'justify-end' }"
    >
      <template #body>
        <UFormField :label="zh ? '负责人' : 'Owner'">
          <USelectMenu
            v-model="owner"
            :items="owners"
            class="w-full"
          />
        </UFormField>
      </template>
      <template #footer>
        <UButton
          color="neutral"
          variant="outline"
          :label="zh ? '取消' : 'Cancel'"
          @click="assignOpen = false"
        />
        <UButton
          :label="zh ? '确认分配' : 'Assign'"
          @click="applyOwner"
        />
      </template>
    </UModal>
  </div>
</template>
