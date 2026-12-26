<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import { parseDate, type DateValue } from '@internationalized/date'

/** 纯日历日期按 YYYY-MM-DD 保存，不转为 UTC 时间戳，避免跨时区偏移。 */
const props = defineProps<{ label: string, disabled?: boolean }>()
const iso = defineModel<string>({ required: true })
const input = useTemplateRef('dateInput')
const calendarOpen = shallowRef(false)
const calendar = computed({
  get() {
    if (!iso.value) return undefined
    try {
      return parseDate(iso.value)
    } catch {
      // 接入接口时，失效的历史值保留在原字段，由所属表单负责校验。
      return undefined
    }
  },
  set(value: DateValue | undefined) {
    iso.value = value?.toString() ?? ''
  }
})
</script>

<template>
  <UInputDate
    ref="dateInput"
    v-model="calendar"
    :aria-label="props.label"
    :disabled="disabled"
    class="w-full"
  >
    <template #trailing>
      <UPopover
        v-model:open="calendarOpen"
        :reference="input?.inputsRef.at(-1)?.$el"
      >
        <UButton
          :aria-label="props.label"
          :disabled="disabled"
          class="px-0"
          color="neutral"
          icon="i-lucide-calendar"
          size="sm"
          variant="link"
        />
        <template #content>
          <UCalendar
            v-model="calendar"
            :aria-label="props.label"
            :disabled="disabled"
            class="p-2"
            @update:model-value="calendarOpen = false"
          />
        </template>
      </UPopover>
    </template>
  </UInputDate>
</template>
