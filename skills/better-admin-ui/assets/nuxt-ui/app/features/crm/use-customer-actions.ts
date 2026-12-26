import { ref, shallowRef } from 'vue'
import {
  type Customer,
  type CustomerFields,
  saveCustomer,
  removeCustomers
} from './records'
import { queryClient } from '@/lib/query-client'
import { STATS_OVERVIEW_QUERY_KEY } from '@/features/dashboard/stats-api'

/** 列表、商机和跟进页共用同一套弹层流程。切换弹层时仅复用被选客户，不共用表单草稿。 */
export function useCustomerActions() {
  const current = ref<Customer>()
  const detailOpen = shallowRef(false)
  const formOpen = shallowRef(false)
  const followOpen = shallowRef(false)
  const victims = ref<Customer[]>([])
  const deleteOpen = shallowRef(false)
  const toast = useToast()
  function detail(customer: Customer) {
    current.value = customer
    detailOpen.value = true
  }
  function edit(customer?: Customer) {
    detailOpen.value = false
    current.value = customer
    formOpen.value = true
  }
  function follow(customer?: Customer) {
    detailOpen.value = false
    current.value = customer
    followOpen.value = true
  }
  function confirmDelete(rows: Customer[]) {
    victims.value = rows
    deleteOpen.value = true
  }
  function changed(title: string) {
    void queryClient.invalidateQueries({ queryKey: STATS_OVERVIEW_QUERY_KEY })
    toast.add({ color: 'success', title })
  }
  function save(values: CustomerFields) {
    saveCustomer(values, current.value?.id)
    changed(current.value ? '客户资料已更新' : '已创建客户')
  }
  function remove() {
    removeCustomers(victims.value.map(v => v.id))
    changed(`已删除 ${victims.value.length} 个客户`)
    deleteOpen.value = false
    victims.value = []
  }
  return {
    current,
    detailOpen,
    formOpen,
    followOpen,
    deleteOpen,
    victims,
    detail,
    edit,
    follow,
    confirmDelete,
    save,
    remove
  }
}
