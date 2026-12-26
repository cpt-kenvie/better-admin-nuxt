<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import { z } from 'zod'
import { customers, logs, methods } from './records'
import { queryClient } from '@/lib/query-client'
import { STATS_OVERVIEW_QUERY_KEY } from '@/features/dashboard/stats-api'

const props = defineProps<{ customerId?: string }>()
const open = defineModel<boolean>('open', { required: true })
const { locale } = useI18n()
const zh = computed(() => locale.value === 'zh-CN')
const state = reactive({ customer: '', method: methods[0], note: '' })
const schema = computed(() =>
  z.object({
    customer: z.string().min(1, zh.value ? '请选择客户' : 'Select a customer'),
    method: z.string().min(1),
    note: z
      .string()
      .trim()
      .min(1, zh.value ? '请填写跟进记录' : 'Enter a note')
  })
)
const toast = useToast()
watch(open, (v) => {
  if (v)
    Object.assign(state, {
      customer: props.customerId ?? customers[0]?.id ?? '',
      method: methods[0],
      note: ''
    })
})
async function submit() {
  logs.unshift({
    ...state,
    note: state.note.trim(),
    id: crypto.randomUUID(),
    time: new Date().toISOString()
  })
  open.value = false
  await queryClient.invalidateQueries({ queryKey: STATS_OVERVIEW_QUERY_KEY })
  toast.add({
    color: 'success',
    title: zh.value ? '已保存跟进记录' : 'Follow-up saved'
  })
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="zh ? '新增跟进' : 'Add follow-up'"
    :ui="{ content: 'sm:max-w-lg', footer: 'justify-end' }"
    :dismissible="false"
  >
    <template #body>
      <UForm
        id="follow-form"
        :schema="schema"
        :state="state"
        class="flex flex-col gap-4"
        @submit="submit"
      >
        <UFormField
          name="customer"
          :label="zh ? '客户名称' : 'Company'"
          required
        >
          <USelectMenu
            v-model="state.customer"
            :items="customers"
            label-key="name"
            value-key="id"
            class="w-full"
          />
        </UFormField>
        <UFormField
          name="method"
          :label="zh ? '跟进方式' : 'Channel'"
        >
          <USelect
            v-model="state.method"
            :items="methods"
            class="w-full"
          />
        </UFormField>
        <UFormField
          name="note"
          :label="zh ? '跟进记录' : 'Notes'"
          required
        >
          <UTextarea
            v-model="state.note"
            :rows="5"
            :maxlength="500"
            class="w-full"
            :placeholder="
              zh ? '记录沟通结果和下一步安排' : 'Outcome and next steps'
            "
          />
        </UFormField>
      </UForm>
    </template>
    <template #footer>
      <UButton
        color="neutral"
        variant="outline"
        :label="zh ? '取消' : 'Cancel'"
        @click="open = false"
      />
      <UButton
        type="submit"
        form="follow-form"
        :label="zh ? '保存跟进' : 'Save'"
      />
    </template>
  </UModal>
</template>
