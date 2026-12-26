/** 仅保留示例页面消费的类型，用真实业务实体接入时按项目契约调整。 */
export interface AuthUser {
  id: string
  username: string
  displayName: string
  email: string
  avatar: string | null
  phone: string | null
  tags: string[]
  website: string | null
  githubUsername: string | null
  xUsername: string | null
  roles: string[]
  permissions: string
}

export interface MenuNode {
  id: string
  label: string
  i18nKey?: string | null
  icon: string
  to?: string | null
  parentId?: string | null
  sort: number
  keepAlive: boolean
  hideInMenu: boolean
  enabled: boolean
  defaultOpen: boolean
  permissions: string
  userPermissions?: string | null
  children?: MenuNode[]
}

export interface StatsSeriesPoint {
  date: string
  count: number
}

export interface StatsKpis {
  usersTotal: number
  usersTodayNew: number
  usersDailyNew: StatsSeriesPoint[]
  loginsToday: number
  loginsYesterday: number
  loginsDailyNew: StatsSeriesPoint[]
  logsTotal: number
  logsToday: number
  logsDailyNew: StatsSeriesPoint[]
  deptsCount: number
  postsCount: number
}

export interface StatsRoleSlice {
  roleCode: string
  roleName: string
  count: number
}

export interface StatsNoticeItem {
  id: string
  title: string
  publishTime: string
  publisherName: string | null
  publisherAvatar: string | null
}

export interface StatsLogItem {
  id: string
  action: string
  username: string | null
  displayName: string | null
  avatar: string | null
  createdAt: string
}

export interface StatsOverview {
  kpis: StatsKpis
  loginTrend: StatsSeriesPoint[]
  roleDistribution: StatsRoleSlice[]
  latestNotices: StatsNoticeItem[]
  recentLogs: StatsLogItem[]
}

export interface AppNotification {
  id: string
  type: 'notice_publish' | 'notice_remind' | 'system'
  title: string
  content: string | null
  link: string | null
  readAt: string | null
  createdAt: string
}
