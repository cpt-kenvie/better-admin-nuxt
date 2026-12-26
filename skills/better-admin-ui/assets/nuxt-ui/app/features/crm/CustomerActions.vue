<script setup lang="ts">
import { computed } from 'vue'
import type { DropdownMenuItem } from '@nuxt/ui'

const emit = defineEmits<{ detail: [], edit: [], follow: [], remove: [] }>()
const { locale } = useI18n()
const zh = computed(() => locale.value === 'zh-CN')
const items = computed<DropdownMenuItem[][]>(() => [
  [
    {
      label: zh.value ? '查看详情' : 'View details',
      icon: 'i-lucide-eye',
      onSelect: () => emit('detail')
    },
    {
      label: zh.value ? '编辑' : 'Edit',
      icon: 'i-lucide-pencil-line',
      onSelect: () => emit('edit')
    },
    {
      label: zh.value ? '写跟进' : 'Add follow-up',
      icon: 'i-lucide-notebook-pen',
      onSelect: () => emit('follow')
    },
    {
      label: zh.value ? '删除' : 'Delete',
      color: 'error',
      icon: 'i-lucide-trash-2',
      onSelect: () => emit('remove')
    }
  ]
])
</script>

<template>
  <UDropdownMenu
    :items="items"
    :content="{ align: 'center' }"
  >
    <UButton
      :aria-label="zh ? '操作' : 'Actions'"
      icon="i-lucide-ellipsis"
      color="neutral"
      variant="ghost"
      size="sm"
    />
  </UDropdownMenu>
</template>
