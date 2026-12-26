/**
 * 清理超过保留天数的历史日志，保留演示记录。仅在运维明确运行时执行。
 * 连接选项与 Nuxt 服务端及迁移脚本共用同一配置。
 */
import postgres from 'postgres'
import { resolveDatabaseSslConfig } from '../server/db/ssl.ts'

// 保留期限与每轮批量删除上限。
const DELETE_CHUNK_SIZE = 1000
const RETENTION_DAYS = Number(process.env.LOG_RETENTION_DAYS ?? 30)

if (!Number.isFinite(RETENTION_DAYS) || RETENTION_DAYS <= 0) {
  console.error('[clean-logs] LOG_RETENTION_DAYS 必须为正整数')
  process.exit(1)
}

const connectionString = process.env.DATABASE_URL

if (!connectionString) {
  console.error('[clean-logs] DATABASE_URL 环境变量未设置')
  process.exit(1)
}

const sql = postgres(connectionString, {
  prepare: false,
  ssl: resolveDatabaseSslConfig(),
  max: 1
})

try {
  let deleted = 0

  // 每批只锁定 1000 条待删日志，清空后继续；跳过 faker 布景日志
  // （detail.seed=true，契约 v1.10.0，与 Nest 端 log-cleanup 一致）。
  for (;;) {
    const result = await sql`
      WITH batch AS (
        SELECT id
        FROM logs
        WHERE created_at < now() - (${RETENTION_DAYS} || ' days')::interval
          AND coalesce(detail->>'seed', '') <> 'true'
        LIMIT ${DELETE_CHUNK_SIZE}
      )
      DELETE FROM logs
      USING batch
      WHERE logs.id = batch.id
      RETURNING logs.id
    `

    deleted += result.count
    if (result.count < DELETE_CHUNK_SIZE) break
  }

  console.log(
    `[clean-logs] 已清理 ${deleted} 条 ${RETENTION_DAYS} 天前的日志（seed 布景除外）`
  )
} finally {
  await sql.end()
}
