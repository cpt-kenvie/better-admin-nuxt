import { fileURLToPath } from 'node:url'
import { hash } from 'bcryptjs'
import { drizzle } from 'drizzle-orm/postgres-js'
import { migrate } from 'drizzle-orm/postgres-js/migrator'
import { nanoid } from 'nanoid'
import postgres from 'postgres'
import { getPasswordError } from '../app/lib/password-validation.ts'
import { resolveDatabaseSslConfig } from '../server/db/ssl.ts'
import { seedDatabase } from './seed.ts'

/** 数据库命令共用同一套本地迁移记录。连接使用单条会话，不经过事务连接池。 */
const migrationsFolder = fileURLToPath(new URL('../drizzle/', import.meta.url))
/** bcrypt 工作因子与应用创建账号时一致。 */
const rounds = 10
/** 只锁住本应用的初始化任务，连接关闭时 PostgreSQL 自动释放。 */
const lockName = 'better-admin-nuxt:database-init'
const action = process.argv[2]
const url = process.env.DATABASE_URL
const isDemo = process.env.DEMO_MODE === 'true'

if (!url) throw new Error('请在 .env 或环境变量中指定 DATABASE_URL。')
if (action !== 'init' && action !== 'migrate' && action !== 'seed') {
  throw new Error('请选择 init、migrate 或 seed。')
}

const client = postgres(url, {
  max: 1,
  prepare: false,
  ssl: resolveDatabaseSslConfig(),
  connect_timeout: 10,
  onnotice: () => {}
})
const db = drizzle(client)

async function initialize() {
  await client`SELECT pg_advisory_lock(hashtext(${lockName}))`

  if (action !== 'seed') {
    await migrate(db, { migrationsFolder })
    console.log('数据库迁移已完成。')
  }
  if (action === 'migrate') return

  // 已有账户时不追加授权、不改密码、不改配置，避免误将现有账号提升为管理员。
  const [state] = await client<{ populated: boolean }[]>`
    SELECT EXISTS (SELECT 1 FROM users) AS populated
  `
  if (state?.populated) {
    console.log('已存在用户，跳过初始数据。')
    return
  }
  const password = process.env.SEED_ADMIN_PASSWORD
  if (!password || getPasswordError(password, 'admin')) {
    throw new Error(
      '请设置 SEED_ADMIN_PASSWORD，8–20 位可打印 ASCII 字符，含字母和数字，不含空格或用户名 admin。'
    )
  }
  const passwordHash = await hash(password, rounds)
  // 仅全新演示库创建只读演示身份，不使用公开的默认口令。
  const demoHashes = isDemo
    ? await Promise.all([hash(nanoid(), rounds), hash(nanoid(), rounds)])
    : undefined
  await seedDatabase(db, passwordHash, demoHashes)
  console.log('已初始化管理员、菜单、字典和角色。登录名为 admin。')
}

try {
  await initialize()
} catch (error) {
  // 只报告原因和数据库错误代码，避免输出连接串、查询参数或哈希。
  const reason
    = error instanceof Error && error.message.startsWith('请设置')
      ? error.message
      : error instanceof Error && 'code' in error
        ? String(error.code)
        : '请检查数据库连接、迁移权限和现有数据。'
  console.error('数据库初始化未完成。', reason)
  process.exitCode = 1
} finally {
  await client.end({ timeout: 5 })
}
