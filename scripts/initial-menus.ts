import { Permissions } from '../server/lib/permissions.ts'

/** 初始化菜单使用项目现有的权限位。控制台在前端注入，不重复写入数据库。 */
const basic
  = Permissions.SEARCH.bits
    | Permissions.ADD.bits
    | Permissions.EDIT.bits
    | Permissions.DELETE.bits
    | Permissions.BATCH_DELETE.bits
    | Permissions.ADD_CHILD.bits
    | Permissions.RESET.bits
    | Permissions.RESET_PASSWORD.bits

/** 新库使用的菜单定义。没有路径的节点为分组，子项的数组位置决定展示顺序。 */
export interface InitialMenu {
  key: string
  icon: string
  to?: string
  bits?: bigint
  children?: InitialMenu[]
}

export const initialMenus: InitialMenu[] = [
  {
    key: 'org',
    icon: 'building-2',
    children: [
      { key: 'depts', icon: 'network', to: '/org/depts', bits: basic },
      { key: 'posts', icon: 'briefcase', to: '/org/posts', bits: basic },
      {
        key: 'directory',
        icon: 'book-user',
        to: '/org/directory',
        bits: basic | Permissions.EXPORT.bits
      },
      { key: 'notices', icon: 'megaphone', to: '/org/notices', bits: basic },
      { key: 'org-chart', icon: 'git-fork', to: '/org/chart', bits: basic }
    ]
  },
  {
    key: 'system',
    icon: 'settings-2',
    children: [
      { key: 'users', icon: 'users', to: '/settings/users', bits: basic },
      {
        key: 'roles',
        icon: 'shield-check',
        to: '/settings/roles',
        bits: basic | Permissions.GRANT.bits
      },
      {
        key: 'permissions',
        icon: 'key-round',
        to: '/settings/permissions',
        bits: basic
      },
      { key: 'menus', icon: 'menu', to: '/settings/menus', bits: basic },
      { key: 'dicts', icon: 'book-text', to: '/settings/dicts', bits: basic },
      { key: 'logs', icon: 'scroll-text', to: '/settings/logs', bits: basic }
    ]
  },
  {
    key: 'exception',
    icon: 'shield-alert',
    children: [
      { key: 'exception.403', icon: 'shield-x', to: '/exception/403' },
      { key: 'exception.404', icon: 'file-question', to: '/exception/404' },
      { key: 'exception.500', icon: 'server-crash', to: '/exception/500' }
    ]
  },
  {
    key: 'playground',
    icon: 'flask-conical',
    children: [
      {
        key: 'playground.codeBlock',
        icon: 'square-code',
        to: '/playground/code-block'
      },
      {
        key: 'playground.countTo',
        icon: 'hash',
        children: [
          {
            key: 'playground.numberFlow',
            icon: 'arrow-up-1-0',
            to: '/playground/count-to/number-flow'
          },
          {
            key: 'playground.animatedCounter',
            icon: 'tally-5',
            to: '/playground/count-to/animated-counter'
          }
        ]
      },
      {
        key: 'playground.aiKit',
        icon: 'sparkles',
        children: [
          {
            key: 'playground.fluidOrb',
            icon: 'orbit',
            to: '/playground/ai-kit/fluid-orb'
          },
          {
            key: 'playground.gridReveal',
            icon: 'grid-2x2',
            to: '/playground/ai-kit/grid-reveal'
          },
          {
            key: 'playground.matrixOrb',
            icon: 'atom',
            to: '/playground/ai-kit/matrix-orb'
          }
        ]
      },
      {
        key: 'playground.githubActivity',
        icon: 'calendar-days',
        to: '/playground/github-activity'
      },
      {
        key: 'playground.themeSwitchAnimation',
        icon: 'sun-moon',
        to: '/playground/theme-switch-animation'
      },
      {
        key: 'playground.loaders',
        icon: 'loader-circle',
        to: '/playground/loaders'
      },
      {
        key: 'playground.okrTree',
        icon: 'workflow',
        to: '/playground/okr-tree'
      }
    ]
  }
]
