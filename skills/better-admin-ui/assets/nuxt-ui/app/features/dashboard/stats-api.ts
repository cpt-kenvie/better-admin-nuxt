import type { StatsOverview } from '@/lib/api-types'
import {
  customers,
  customerOf,
  day,
  deals,
  logs,
  methods,
  sources,
  tasks
} from '../crm/records'

/** 原版工作台从此处取数。适配客户数据时保留其组件、图表和加载状态。 */
export const STATS_OVERVIEW_QUERY_KEY = ['stats', 'overview'] as const
const actionNames = ['crm.phone', 'crm.chat', 'crm.visit', 'crm.mail']

export async function fetchStatsOverview(): Promise<StatsOverview> {
  const days = Array.from({ length: 30 }, (_, i) => day(i - 29))
  const month = days.map(date => ({
    date,
    count: logs.filter(
      row => new Date(row.time).toLocaleDateString('sv-SE') === date
    ).length
  }))
  const newCustomers = days
    .slice(-7)
    .map(date => ({
      date,
      count: customers.filter(c => c.created === date).length
    }))
  const opportunities = days
    .slice(-7)
    .map(date => ({
      date,
      count: deals.filter(item => customerOf(item.customer)?.created === date)
        .length
    }))
  const pending = tasks.filter(item => !item.done)
  return {
    kpis: {
      usersTotal: customers.length,
      usersTodayNew: newCustomers[6].count,
      usersDailyNew: newCustomers,
      loginsToday: month[29].count,
      loginsYesterday: month[28].count,
      loginsDailyNew: month.slice(-7),
      logsTotal: deals.length,
      logsToday: deals.filter(d => d.stage !== '已赢单').length,
      logsDailyNew: opportunities,
      deptsCount: pending.length,
      postsCount: pending.filter(
        item => customerOf(item.customer)?.followUp === day(0)
      ).length
    },
    loginTrend: month,
    roleDistribution: sources.map((name, i) => ({
      roleCode: String(i),
      roleName: name,
      count: customers.filter(c => c.source === name).length
    })),
    recentLogs: logs.slice(0, 7).map(item => ({
      id: item.id,
      action: actionNames[methods.indexOf(item.method)],
      username: null,
      displayName: customerOf(item.customer)?.name ?? null,
      avatar: null,
      createdAt: item.time
    })),
    latestNotices: pending.slice(0, 5).map((item) => {
      const customer = customerOf(item.customer)
      return {
        id: item.customer,
        title: `${item.title} · ${customer?.name ?? ''}`,
        publishTime: `${customer?.followUp || day(0)}T09:00:00`,
        publisherName: customer?.owner ?? null,
        publisherAvatar: null
      }
    })
  }
}
