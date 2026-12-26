import { author, repository } from '../../package.json'

/** 侧栏的仓库链接来自 package.json。保留独立仓库与原作者链接的区别。 */
function parseGitHubRepo(url: string): { owner: string, name: string } {
  const matched = /github\.com[/:]([^/]+)\/([^/]+?)(?:\.git)?$/.exec(url)

  if (!matched) {
    throw new Error(`package.json repository.url 解析失败：${url}`)
  }

  return { owner: matched[1], name: matched[2] }
}

const repo = parseGitHubRepo(repository.url)
// 仓库地址指向当前项目，演示场库及原作者版权仍指向上游作者。
const upstream = author.name

interface EnvConfig {
  /** 站点名称（品牌名），如 "Better Admin" */
  appName: string
  appDesc: string
  /** 后端 API Base URL（含全局前缀 /api）；Nuxt 端为同源 Nitro server routes */
  apiBaseUrl: string
  /** 项目仓库 GitHub 地址 */
  repoUrl: string
  /** 作者 GitHub 主页 */
  ownerUrl: string
  /** 作者 GitHub 用户名（登录页版权署名） */
  ownerName: string
  /** 官方文档站（website 应用） */
  docsUrl: string
  /** 作者博客 */
  blogUrl: string
}

const config: EnvConfig = {
  appName: 'Better Admin',
  appDesc: '团队协作与业务管理平台。',
  apiBaseUrl: '/api',
  repoUrl: `https://github.com/${repo.owner}/${repo.name}`,
  ownerUrl: author.url,
  ownerName: upstream,
  docsUrl: 'https://www.better-admin.cc',
  blogUrl: 'https://www.baiwumm.com'
}

/** plugin 启动时注入 runtimeConfig.public（覆盖默认值）。 */
export function initEnv(publicConfig: Partial<EnvConfig>) {
  Object.assign(config, publicConfig)
}

export const ENV = config

/** 作者名下指定仓库的 GitHub 地址（playground 元信息与演示仓库榜共用）。 */
export function githubUrl(slug: string): string {
  return `https://github.com/${upstream}/${slug}`
}
