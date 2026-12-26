import { reactive } from 'vue'
import {
  companyNames,
  persons,
  cities,
  notes,
  plans,
  taskTitles
} from './fixtures'

/** 业务选项与演示数据保存在当前页面内存，刷新恢复，不读写真实客户数据。 */
export const owners = ['林晓', '许嘉宁', '陈远', '顾言希']
export const sources = ['渠道推荐', '官网咨询', '线下活动', '主动拓展']
export const stages = ['待联系', '跟进中', '已签约', '暂缓']
export const methods = ['电话', '微信', '面谈', '邮件']
export const dealStages = ['需求沟通', '方案确认', '商务洽谈', '已赢单']
const today = new Date()
const volumes = [
  8, 5, 9, 6, 3, 6, 4, 8, 10, 3, 6, 9, 7, 6, 3, 1, 9, 5, 6, 9, 12, 8, 6, 5, 7,
  3, 4, 6, 4, 2
]
const created = [5, 3, 6, 4, 1, 3, 2, 2, 4, 1, 0, 2, 2, 1].flatMap((n, i) =>
  Array<number>(n).fill(i)
)

export interface CustomerFields {
  name: string
  person: string
  phone: string
  stage: string
  owner: string
  source: string
  city: string
  followUp: string
}
export interface Customer extends CustomerFields {
  id: string
  created: string
}

export interface FollowUp {
  id: string
  customer: string
  time: string
  method: string
  note: string
}

export function day(offset: number) {
  const d = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate() + offset
  )
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export const customers = reactive<Customer[]>(
  companyNames.map((name, index) => ({
    id: String(index + 1),
    name,
    person: persons[index % persons.length],
    city: cities[index % cities.length],
    phone: `1380000${1280 + index * 37}`,
    stage: stages[[1, 2, 0, 1, 1, 3, 2][index % 7]],
    owner: owners[index % owners.length],
    source: sources[[0, 1, 0, 2, 1, 0, 3, 0, 1][index % 9]],
    created: day(-created[index]),
    followUp: day(index % 8)
  }))
)

let nextId = customers.length + 1
export const deals = reactive(
  customers
    .filter(item => ['已签约', '跟进中'].includes(item.stage))
    .map((item, i) => ({
      customer: item.id,
      title: plans[i % plans.length],
      stage: item.stage === '已签约' ? '已赢单' : dealStages[i % 3],
      amount: [22000, 56000, 67000, 38500, 92000, 148000][i % 6]
    }))
)
export const tasks = reactive(
  customers
    .filter(customer => customer.stage === '跟进中')
    .map((item, i) => ({
      customer: item.id,
      title: taskTitles[i % taskTitles.length],
      done: i % 6 === 5
    }))
)
export const logs = reactive<FollowUp[]>(
  volumes.flatMap((n, offset) =>
    Array.from({ length: n }, (_, i) => {
      const item = customers[(i * 3 + offset * 7) % customers.length]
      const time = new Date(today)
      time.setDate(time.getDate() - offset)
      time.setHours(
        Math.max(0, today.getHours() - i),
        Math.max(0, today.getMinutes() - i),
        0,
        0
      )
      return {
        id: `${offset}-${i}`,
        customer: item.id,
        time: time.toISOString(),
        method: methods[(offset + i) % methods.length],
        note: notes[(offset + i) % notes.length]
      }
    })
  )
)

/** 表单、表格与看板消费同一组响应式记录，删除只影响本次预览。 */
export function saveCustomer(values: CustomerFields, id?: string) {
  const row = customers.find(item => item.id === id)
  if (row) Object.assign(row, values)
  else customers.unshift({ ...values, id: String(nextId++), created: day(0) })
}

export function removeCustomers(ids: string[]) {
  const selected = new Set(ids)
  for (const records of [deals, logs, tasks]) {
    for (let i = records.length - 1; i >= 0; i--) {
      if (selected.has(records[i].customer)) records.splice(i, 1)
    }
  }
  for (let i = customers.length - 1; i >= 0; i--) {
    if (selected.has(customers[i].id)) customers.splice(i, 1)
  }
}

export function customerOf(id: string) {
  return customers.find(item => item.id === id)
}

export function followUpTime(iso: string) {
  return new Date(iso).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  })
}
