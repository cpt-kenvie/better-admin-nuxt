<script setup lang="ts">
import type { FormSubmitEvent } from '@nuxt/ui'
import { z } from 'zod'
import { reactive, watch } from 'vue'
import {
  day,
  owners,
  sources,
  stages,
  type Customer,
  type CustomerFields
} from './records'
import BusinessDate from '@/components/common/BusinessDate.vue'

const open = defineModel<boolean>('open', { required: true })
const props = defineProps<{ customer?: Customer }>()
const emit = defineEmits<{ save: [values: CustomerFields] }>()
const { locale } = useI18n()
const zh = computed(() => locale.value === 'zh-CN')
const title = computed(() =>
  props.customer
    ? zh.value
      ? '编辑客户'
      : 'Edit customer'
    : zh.value
      ? '新增客户'
      : 'New customer'
)

/** 在 UForm 内完成业务字段校验。仅在打开时建立副本，取消时不修改原表格行。 */
const schema = computed(() =>
  z.object({
    name: z
      .string()
      .trim()
      .min(1, zh.value ? '请填写客户名称' : 'Enter a company name'),
    person: z
      .string()
      .trim()
      .min(1, zh.value ? '请填写联系人' : 'Enter a contact'),
    phone: z
      .string()
      .trim()
      .regex(
        /^(?=(?:\D*\d){6})[+0-9()\s-]{6,24}$/,
        zh.value ? '请输入有效联系电话' : 'Enter a valid phone number'
      ),
    stage: z.string().min(1),
    owner: z.string().min(1),
    source: z.string().min(1),
    city: z.string().trim(),
    followUp: z.string()
  })
)
function initial(): CustomerFields {
  const c = props.customer
  return {
    name: c?.name ?? '',
    person: c?.person ?? '',
    phone: c?.phone ?? '',
    stage: c?.stage ?? stages[0],
    owner: c?.owner ?? owners[0],
    source: c?.source ?? sources[1],
    city: c?.city ?? '',
    followUp: c?.followUp ?? day(1)
  }
}
const state = reactive(initial())
watch(open, (value) => {
  if (value) Object.assign(state, initial())
})
function submit(event: FormSubmitEvent<CustomerFields>) {
  emit('save', event.data)
  open.value = false
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="title"
    :dismissible="false"
    :ui="{ content: 'sm:max-w-lg', footer: 'justify-end' }"
  >
    <template #body>
      <UForm
        id="crm-customer-form"
        :schema="schema"
        :state="state"
        :validate-on="['input', 'change']"
        class="flex flex-col gap-4"
        @submit="submit"
      >
        <UFormField
          :label="zh ? '客户名称' : 'Company'"
          name="name"
          required
        >
          <UInput
            v-model="state.name"
            class="w-full"
            :maxlength="64"
            autofocus
            :placeholder="zh ? '请输入客户名称' : 'Company name'"
          />
        </UFormField>
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <UFormField
            :label="zh ? '联系人' : 'Contact'"
            name="person"
            required
          >
            <UInput
              v-model="state.person"
              class="w-full"
              :maxlength="30"
              :placeholder="zh ? '请输入联系人' : 'Contact person'"
            />
          </UFormField>
          <UFormField
            :label="zh ? '联系电话' : 'Phone'"
            name="phone"
            required
          >
            <UInput
              v-model="state.phone"
              type="tel"
              class="w-full"
              :maxlength="24"
              :placeholder="zh ? '请输入联系电话' : 'Phone number'"
            />
          </UFormField>
          <UFormField
            :label="zh ? '客户状态' : 'Status'"
            name="stage"
          >
            <USelect
              v-model="state.stage"
              :aria-label="zh ? '客户状态' : 'Status'"
              :items="stages"
              class="w-full"
            />
          </UFormField>
          <UFormField
            :label="zh ? '客户来源' : 'Source'"
            name="source"
          >
            <USelect
              v-model="state.source"
              :aria-label="zh ? '客户来源' : 'Source'"
              :items="sources"
              class="w-full"
            />
          </UFormField>
          <UFormField
            :label="zh ? '负责人' : 'Owner'"
            name="owner"
          >
            <USelectMenu
              v-model="state.owner"
              :items="owners"
              :aria-label="zh ? '负责人' : 'Owner'"
              class="w-full"
            />
          </UFormField>
          <UFormField
            :label="zh ? '所在城市' : 'City'"
            name="city"
          >
            <UInput
              v-model="state.city"
              :placeholder="zh ? '请输入城市' : 'City'"
              class="w-full"
              :maxlength="30"
            />
          </UFormField>
        </div>
        <UFormField
          name="followUp"
          :label="zh ? '下次跟进日期' : 'Follow-up date'"
        >
          <BusinessDate
            v-model="state.followUp"
            :label="zh ? '下次跟进日期' : 'Follow-up date'"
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
        form="crm-customer-form"
        :label="zh ? '确认' : 'Save'"
      />
    </template>
  </UModal>
</template>
