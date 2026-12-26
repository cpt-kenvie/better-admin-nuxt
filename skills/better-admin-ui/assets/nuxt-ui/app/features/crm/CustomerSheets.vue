<script setup lang="ts">
import CustomerDetail from './CustomerDetail.vue'
import CustomerFormDialog from './CustomerFormDialog.vue'
import FollowUpDialog from './FollowUpDialog.vue'
import type { useCustomerActions } from './use-customer-actions'

/** 将三个独立浮层挂在页面级，避免表格每一行创建一份表单。 */
const props = defineProps<{ actions: ReturnType<typeof useCustomerActions> }>()
const emit = defineEmits<{ saved: [] }>()
const { current, detailOpen, followOpen, formOpen, edit, follow, save }
  = props.actions
</script>

<template>
  <CustomerDetail
    v-model:open="detailOpen"
    :customer="current"
    @edit="edit(current)"
    @follow="follow(current)"
  />
  <CustomerFormDialog
    v-model:open="formOpen"
    :customer="current"
    @save="
      values => {
        save(values)
        emit('saved')
      }
    "
  />
  <FollowUpDialog
    v-model:open="followOpen"
    :customer-id="current?.id"
  />
</template>
