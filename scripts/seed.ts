import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import { nanoid } from 'nanoid'
import {
  dictItems,
  dictTypes,
  menus,
  roleMenus,
  roles,
  userRoles,
  users
} from '../server/db/schema.ts'
import {
  Permissions,
  SUPER_ADMIN_BITS,
  SUPER_ADMIN_ROLE_CODE
} from '../server/lib/permissions.ts'
import menuTranslations from '../i18n/locales/zh-CN/menu.json' with { type: 'json' }
import { initialMenus, type InitialMenu } from './initial-menus.ts'

/** 仅初始化系统使用的三类字典，保留初始值顺序和语言键。 */
const dictionaries = [
  {
    code: 'user_status',
    name: '用户状态',
    entries: { active: '启用', disabled: '停用' }
  },
  {
    code: 'log_type',
    name: '日志类型',
    entries: {
      operation: '操作日志',
      login: '登录日志',
      api: 'API 日志',
      error: '错误日志'
    }
  },
  {
    code: 'notice_status',
    name: '公告状态',
    entries: { draft: '草稿', published: '已发布', withdrawn: '已撤回' }
  }
]

/** 目录名称与前端直接复用同一份中文词条，防止维护两套菜单名称。 */
const labels: Readonly<Record<string, string>> = menuTranslations

function buildMenus(
  nodes: InitialMenu[],
  parentId: string | null = null
): (typeof menus.$inferInsert)[] {
  return nodes.flatMap((node, sort) => {
    const id = nanoid()
    const i18nKey = `menu.${node.key}`
    const label = labels[i18nKey]
    if (!label) throw new Error(`菜单没有中文名称：${i18nKey}`)
    const menu = {
      id,
      label,
      i18nKey,
      parentId,
      sort,
      icon: node.icon,
      to: node.to ?? null,
      permissions: node.bits ?? 0n,
      defaultOpen: !parentId && (node.key === 'system' || node.key === 'org'),
      keepAlive: Boolean(node.to && node.bits)
    }
    return [menu, ...buildMenus(node.children ?? [], id)]
  })
}

/** 在空库中一次性写入整套初始数据，任一约束失败时整笔回滚。 */
export async function seedDatabase(
  db: PostgresJsDatabase,
  passwordHash: string,
  demoHashes?: [string, string]
) {
  const superId = nanoid()
  const adminId = nanoid()
  const userId = nanoid()
  const records = buildMenus(initialMenus)
  await db.transaction(async (tx) => {
    await tx.insert(roles).values([
      {
        id: superId,
        code: SUPER_ADMIN_ROLE_CODE,
        name: '超级管理员',
        description: '全量管理权限',
        sort: 0
      },
      {
        id: adminId,
        code: 'admin',
        name: '管理员',
        description: '常规管理权限',
        sort: 1
      }
    ])
    await tx.insert(users).values({
      id: userId,
      username: 'admin',
      displayName: '管理员',
      email: 'admin@example.com',
      passwordHash
    })
    await tx.insert(userRoles).values({ userId, roleId: superId })
    await tx.insert(menus).values(records)
    await tx.insert(roleMenus).values(
      records.map(menu => ({
        roleId: superId,
        menuId: menu.id,
        permissions: SUPER_ADMIN_BITS
      }))
    )
    await tx
      .insert(dictTypes)
      .values(
        dictionaries.map(({ code, name }) => ({ id: nanoid(), code, name }))
      )
    await tx.insert(dictItems).values(
      dictionaries.flatMap(({ code, entries }) =>
        Object.entries(entries).map(([value, label], sort) => ({
          id: nanoid(),
          typeCode: code,
          value,
          label,
          sort,
          i18nKey: `dict.${code}.${value}`
        }))
      )
    )
    if (!demoHashes) return

    const managerId = nanoid()
    const manager = nanoid()
    const member = nanoid()
    await tx
      .insert(roles)
      .values({ id: managerId, code: 'sys_admin', name: '系统管理员', sort: 2 })
    await tx.insert(users).values([
      {
        id: manager,
        username: 'demo_manager',
        displayName: '演示管理员',
        email: 'manager@example.com',
        passwordHash: demoHashes[0]
      },
      {
        id: member,
        username: 'demo_member',
        displayName: '演示用户',
        email: 'member@example.com',
        passwordHash: demoHashes[1]
      }
    ])
    await tx.insert(userRoles).values([
      { userId: manager, roleId: managerId },
      { userId: member, roleId: adminId }
    ])
    await tx.insert(roleMenus).values(
      records.flatMap(menu => [
        {
          roleId: managerId,
          menuId: menu.id,
          permissions: menu.permissions ?? 0n
        },
        {
          roleId: adminId,
          menuId: menu.id,
          permissions:
            (menu.permissions ?? 0n)
            & (Permissions.SEARCH.bits | Permissions.RESET.bits)
        }
      ])
    )
  })
}
