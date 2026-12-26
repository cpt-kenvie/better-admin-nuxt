import type { MenuNode } from './api-types'

/** UI 样例的本地导航。真实项目接入服务端下发的可见菜单。 */
function node(
  id: string,
  label: string,
  icon: string,
  to: string | null,
  children?: MenuNode[]
): MenuNode {
  return {
    id,
    label,
    i18nKey: `menu.${id}`,
    icon,
    to,
    sort: 0,
    keepAlive: Boolean(to && to !== '/'),
    hideInMenu: false,
    enabled: true,
    defaultOpen: Boolean(children),
    permissions: '0',
    children
  }
}

export const CONSOLE_MENU_NODE = node(
  'pageTitle.console',
  '控制台',
  'layout-dashboard',
  '/'
)

export async function fetchMenus(): Promise<MenuNode[]> {
  return [
    CONSOLE_MENU_NODE,
    node('business', '客户中心', 'building-2', null, [
      node('customers', '客户管理', 'users-round', '/customers'),
      node('followups', '跟进记录', 'notebook-pen', '/logs')
    ]),
    node('sales', '销售中心', 'briefcase-business', null, [
      node('deals', '销售商机', 'handshake', '/deals'),
      node('tasks', '我的待办', 'list-checks', '/tasks')
    ])
  ]
}
