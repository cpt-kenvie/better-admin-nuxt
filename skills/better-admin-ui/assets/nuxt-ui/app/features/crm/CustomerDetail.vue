<script setup lang="ts">
import { computed } from 'vue'
import { type Customer, deals, logs, followUpTime } from './records'

const props = defineProps<{ customer?: Customer }>()
const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ edit: [], follow: [] }>()
const { locale } = useI18n()
const zh = computed(() => locale.value === 'zh-CN')
const details = computed(() => {
  const row = props.customer
  if (!row) return []
  return [
    [zh.value ? '联系人' : 'Contact', row.person],
    [zh.value ? '联系电话' : 'Phone', row.phone],
    [zh.value ? '所在城市' : 'City', row.city],
    [zh.value ? '负责人' : 'Owner', row.owner],
    [zh.value ? '客户来源' : 'Source', row.source],
    [zh.value ? '下次跟进日期' : 'Next follow-up', row.followUp]
  ]
})
const relatedDeals = computed(() =>
  deals.filter(d => d.customer === props.customer?.id)
)
const history = computed(() =>
  logs.filter(d => d.customer === props.customer?.id)
)
</script>

<template>
  <USlideover
    v-model:open="open"
    :title="zh ? '客户详情' : 'Customer details'"
    :ui="{ footer: 'justify-end' }"
  >
    <template #body>
      <div
        v-if="customer"
        class="flex flex-col gap-5"
      >
        <div class="flex items-center gap-3">
          <UAvatar
            :text="customer.name.slice(0, 1)"
            size="lg"
          />
          <h2
            class="text-highlighted flex-1 text-base font-semibold wrap-anywhere"
          >
            {{ customer.name }}
          </h2>
          <UBadge
            :label="customer.stage"
            variant="soft"
          />
        </div>
        <dl class="grid grid-cols-2 gap-4">
          <div
            v-for="[key, value] in details"
            :key="key"
          >
            <dt class="text-muted text-xs">
              {{ key }}
            </dt>
            <dd class="mt-1 text-sm wrap-anywhere">
              {{ value || '—' }}
            </dd>
          </div>
        </dl>
        <USeparator />
        <h3 class="font-semibold">
          {{ zh ? '关联商机' : 'Opportunities' }}
        </h3>
        <div
          v-for="item in relatedDeals"
          :key="item.title"
          class="flex flex-wrap items-center gap-2 text-sm"
        >
          <span class="flex-1">{{ item.title }}</span> ¥{{
            item.amount.toLocaleString('zh-CN')
          }}
          <UBadge
            color="neutral"
            variant="soft"
            :label="item.stage"
          />
        </div>
        <p
          v-if="!relatedDeals.length"
          class="text-muted text-sm"
        >
          {{ zh ? '暂无关联商机' : 'No opportunities' }}
        </p>
        <USeparator />
        <h3 class="font-semibold">
          {{ zh ? '跟进记录' : 'Follow-ups' }}
        </h3>
        <div
          v-for="item in history"
          :key="item.id"
          class="text-sm"
        >
          <div class="flex justify-between gap-3">
            <b>{{ item.method }}</b><time class="text-muted text-xs">{{
              followUpTime(item.time)
            }}</time>
          </div>
          <p class="mt-1 whitespace-pre-line wrap-anywhere">
            {{ item.note }}
          </p>
        </div>
        <p
          v-if="!history.length"
          class="text-muted text-sm"
        >
          {{ zh ? '暂无跟进记录' : 'No follow-ups' }}
        </p>
      </div>
    </template>
    <template #footer>
      <UButton
        icon="i-lucide-pencil-line"
        color="neutral"
        variant="outline"
        :label="zh ? '编辑客户' : 'Edit customer'"
        @click="emit('edit')"
      />
      <UButton
        icon="i-lucide-notebook-pen"
        :label="zh ? '写跟进' : 'Add follow-up'"
        @click="emit('follow')"
      />
    </template>
  </USlideover>
</template>
