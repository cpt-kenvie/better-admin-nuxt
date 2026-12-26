import type { AppNotification } from '@/lib/api-types'
import { customerOf, tasks } from '../crm/records'

/** 预览在当前浏览器内维护已读状态。 */
export const reminders: AppNotification[] = reactive(
  tasks.slice(0, 4).map((item, index) => ({
    id: String(index + 1),
    type: 'system' as const,
    title: item.title,
    content: customerOf(item.customer)?.name ?? null,
    link: '/tasks',
    createdAt: new Date(Date.now() - (index + 1) * 3600000).toISOString(),
    readAt: null
  }))
)
export async function fetchUnreadCount() {
  return { count: reminders.filter(r => !r.readAt).length }
}
export async function fetchNotifications(params: {
  page: number
  pageSize: number
  unreadOnly: boolean
}) {
  const data = reminders.filter(r => !params.unreadOnly || !r.readAt)
  return {
    data,
    pagination: {
      page: params.page,
      pageSize: params.pageSize,
      total: data.length
    }
  }
}
export async function readNotification(id: string) {
  const item = reminders.find(r => r.id === id)
  if (item) item.readAt = new Date().toISOString()
}
export async function readAllNotifications() {
  for (const item of reminders) item.readAt = new Date().toISOString()
}
