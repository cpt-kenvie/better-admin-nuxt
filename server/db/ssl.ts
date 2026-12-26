export interface DatabaseSslConfig {
  rejectUnauthorized: boolean
  ca?: string
}

/**
 * 数据库 TLS 配置。
 *
 * 默认保留历史行为以兼容本地 / 自签证书环境；生产可显式开启服务端证书校验。
 * 配置 DATABASE_SSL_CA_CERT 时强制开启校验，避免“传了 CA 却仍未验证”的假加固。
 */
export function resolveDatabaseSslConfig(
  env: Readonly<Record<string, string | undefined>> = process.env
): DatabaseSslConfig | false {
  // 明确指定的本机测试库可以不启用 TLS。云端和其他网络地址沿用原有连接策略。
  const ssl = env.DATABASE_SSL?.trim()
  if (ssl && ssl !== 'true' && ssl !== 'false') {
    throw new Error('DATABASE_SSL 仅允许 true 或 false。')
  }
  if (ssl === 'false') {
    const host = new URL(env.DATABASE_URL ?? '').hostname
    if (!['localhost', '127.0.0.1', '[::1]'].includes(host)) {
      throw new Error('只有本机 PostgreSQL 可显式关闭 TLS。')
    }
    if (env.DATABASE_SSL_CA_CERT?.trim() || env.DATABASE_SSL_REJECT_UNAUTHORIZED?.trim() === 'true') {
      throw new Error('本机关闭 TLS 时请勿同时配置 CA 或强制证书校验。')
    }
    return false
  }

  const rawReject = env.DATABASE_SSL_REJECT_UNAUTHORIZED?.trim()

  if (
    rawReject !== undefined
    && rawReject !== ''
    && rawReject !== 'true'
    && rawReject !== 'false'
  ) {
    throw new Error('DATABASE_SSL_REJECT_UNAUTHORIZED 仅允许 true 或 false。')
  }

  const rawCa = env.DATABASE_SSL_CA_CERT?.replace(/\\n/g, '\n').trim()
  if (
    rawCa
    && (!rawCa.includes('-----BEGIN CERTIFICATE-----')
      || !rawCa.includes('-----END CERTIFICATE-----'))
  ) {
    throw new Error('DATABASE_SSL_CA_CERT 必须是 PEM 格式证书。')
  }

  if (rawCa
    && rawReject === 'false') {
    throw new Error(
      'DATABASE_SSL_CA_CERT 不能与 DATABASE_SSL_REJECT_UNAUTHORIZED=false 同时使用。'
    )
  }

  return {
    rejectUnauthorized: rawReject === 'true'
      || Boolean(rawCa),
    ...(rawCa ? { ca: rawCa } : {})
  }
}
