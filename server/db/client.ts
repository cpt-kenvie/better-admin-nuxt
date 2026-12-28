import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'

import * as schema from './schema'
import { resolveDatabaseSslConfig } from './ssl'

/**
 * Drizzle 数据库客户端（Nuxt 端，逐字平移自 next/src/db/client.ts，仅移除
 * "server-only" 导入——Nitro server/ 目录本身即服务端边界）。
 *
 * 连接信息只允许存在于服务端环境变量 DATABASE_URL，严禁写入前端或提交仓库。
 * 连接池端口 6543（Supabase transaction pooler），URL 中禁止携带 sslmode 参数。
 *
 * SSL：Supabase（及多数云托管 PG）要求 TLS。默认兼容本地 / 自签证书环境；
 * 生产可通过 DATABASE_SSL_REJECT_UNAUTHORIZED=true 开启服务端证书校验，
 * 或用 DATABASE_SSL_CA_CERT 指定 PEM CA（配置后强制校验），与 Nest 端一致。
 *
 * prepare: false：transaction pooler 不支持预编译语句复用，必须禁用。
 *
 * 控制空闲回收、保活、连接寿命和连接建立时间，减少半开连接长期占用池的风险。
 * postgres.js 的时间参数单位均为秒。概览查询另在只读事务内限制语句耗时。
 */
const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  throw new Error('DATABASE_URL 环境变量未设置，无法初始化数据库连接。')
}

export const sql = postgres(connectionString, {
  prepare: false,
  ssl: resolveDatabaseSslConfig(),
  max: 10,
  idle_timeout: 30,
  keep_alive: 30,
  max_lifetime: 60 * 30,
  connect_timeout: 10
})

export const db = drizzle(sql, {
  schema,
  // 数据库参数可能包含敏感字段，默认关闭 SQL 参数日志。
  logger: false
})
