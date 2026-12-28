# Better Admin — Nuxt

基于 [Better Admin v1.3.0](https://github.com/baiwumm/better-admin/tree/d657a482/apps/nuxt) 的独立 Nuxt 4 全栈基础版。仓库根目录就是应用。前端使用 Nuxt UI 4、Tailwind CSS 4、Pinia、TanStack Vue Query 和 nuxt-charts。Nitro 在同一进程提供 76 个 API，通过 Drizzle 和 postgres.js 连接 PostgreSQL。

保留控制台、登录、账号、用户与角色、权限与菜单、字典和日志、组织管理、岗位、通讯录、架构图谱、公告和通知、双语、多标签、命令搜索、偏好设置、异常页与 10 个演示场页面。默认字体为本地 Noto Sans SC 2.004，字重 100–900。

## 安装 Better Admin UI Skill

将下面整段发给 Codex 或其他支持 Agent Skills 的助手。安装 [better-admin-ui](skills/better-admin-ui/) 无需先启动全栈项目。

```text
请从 https://github.com/cpt-kenvie/better-admin-nuxt/tree/main/skills/better-admin-ui 安装用户级 Skill better-admin-ui。如果你是 Codex，请使用 $skill-installer。保留完整目录和资源，已有同名 Skill 时不要覆盖。只安装 Skill，不运行 Nuxt 或初始化数据库。完成后验证并告诉我安装路径和版本。
```

安装后可在下一轮对话中说「使用 $better-admin-ui 创建一个 CRM 后台」。新项目会先让你选择拉取 Nuxt 全栈基础版，或在现有技术栈中按这套样式实现界面。

## 启动

需要 Node.js 22.18+、pnpm 12.3.4 和一个单独的空 PostgreSQL 数据库。推荐 Node 24 LTS 或更高版本。仓库已公开，可直接通过 HTTPS 克隆，无需登录 GitHub。

```powershell
git clone https://github.com/cpt-kenvie/better-admin-nuxt.git
Set-Location better-admin-nuxt
pnpm install --frozen-lockfile
Copy-Item -LiteralPath .env.example -Destination .env
```

首次安装时复制一份 [环境变量模板](.env.example)，已有 `.env` 则保留原配置。按下表填写实际值，密钥只在本地或部署平台配置。

| 变量 | 用途 |
| --- | --- |
| `DATABASE_URL` | PostgreSQL 直连 URL。初始化账号需要有建表和创建 schema 的权限。迁移使用直连或会话池 |
| `DATABASE_SSL` | 默认开启。只有本机无 TLS 的 127.0.0.1、localhost、::1 实例可设为 false |
| `DATABASE_SSL_REJECT_UNAUTHORIZED`、`DATABASE_SSL_CA_CERT` | 生产环境启用证书校验。自定义 CA 使用 PEM 格式 |
| `JWT_SECRET`、`JWT_REFRESH_SECRET` | 每个密钥至少 32 字节，分别生成、不要复用。留空的刷新密钥沿用签名密钥 |
| `SEED_ADMIN_PASSWORD` | 首次创建 admin。8–20 位可打印 ASCII，包含字母和数字，不含空格或用户名。没有默认密码 |
| `DEMO_MODE` | 常规开发保留 false。只有单独的演示库才在初次初始化前设为 true |
| `SUPABASE_URL`、`SUPABASE_SECRET_KEY`、`SUPABASE_AVATAR_BUCKET` | 需要头像上传时配置 Supabase Storage。默认桶名 avatars，凭据仅保留在服务端 |

本地生成独立密钥，每个密钥各执行一次，结果仅写入自己的环境变量。

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
```

配置完成后在仓库根目录执行以下命令。

```powershell
pnpm db:init
pnpm dev
```

打开 [本机管理台](http://localhost:3001)，用 `admin` 和自行设置的初始密码登录。完成首次初始化后可以清空 `SEED_ADMIN_PASSWORD`。开发服务器按 Ctrl+C 停止。

## 数据库和运维

- `pnpm db:init` 先执行 [Drizzle 迁移](drizzle/)，再以事务写入管理员、角色、菜单授权和基础字典。首次密码无效时，已完成的建表迁移仍然保留。修正后可重新执行。库中已有用户时跳过种子，不改密码或覆盖权限。
- `pnpm db:migrate` 仅执行未应用的迁移。`pnpm db:seed` 仅为已迁移的空库写入初始记录。迁移沿用上游的历史记录，其中包含旧表的删除操作。务必核对目标库与迁移历史，已有业务库请先备份、审阅待执行的 SQL。
- 演示模式仅用于隔离的示例数据库。首次初始化会额外创建两种演示身份，开放快捷登录并启用服务端只读限制。不要在含业务数据的库开启演示模式。
- `pnpm storage:init` 是独立的可选操作，会在配置的 Supabase 项目中创建公开读取的头像桶。已有私有桶不会自动改成公开。未使用头像上传时可跳过。
- `pnpm db:clean-logs` 会删除超过 `LOG_RETENTION_DAYS` 指定期限的历史日志，默认 30 天。请仅在确认保留策略后执行。

## 开发和发布

```powershell
pnpm check-locales
pnpm check:api-types
pnpm typecheck
pnpm lint
pnpm test
pnpm build
node --env-file-if-exists=.env .output/server/index.mjs
```

- [OpenAPI](openapi/openapi.yaml) 与 [服务端路由](server/api/) 在同一仓库。变更接口后用 `pnpm gen:api-types` 生成类型，`pnpm check:api-types` 重新生成并检测差异。
- 中英文词条维护在 [i18n/locales](i18n/locales/) 下，不依赖跨目录同步。`NUXT_PUBLIC_APP_NAME`、`NUXT_PUBLIC_APP_DESC`、`NUXT_PUBLIC_DOCS_URL`、`NUXT_PUBLIC_BLOG_URL` 可按产品配置。公开变量不能放密钥。
- [主样式](app/assets/css/main.css) 同时加载 Tailwind 与 Nuxt UI。[应用根组件](app/app.vue) 保留 UApp 与色彩模式滤镜。[用户表单](app/features/users/UserFormDialog.vue) 展示 USelect、USelectMenu 和 UInputDate 配合 UPopover、UCalendar 的实际用法。
- 生产部署使用支持 Node 与 PostgreSQL TCP 连接的主机。数据库迁移独立执行。使用 HTTPS，生产登录 Cookie 要求安全连接。
- 页面仅自动加载同源或内嵌资源。字体、图片、脚本和样式随应用发布，动态图标由本站 Nitro 读取本地集合。API 请使用同源路径。外链头像显示姓名首字，外链公告图片显示替代文字。头像上传仍由服务端按配置写入 Supabase Storage。文档等链接仅在用户点击后打开。
- 使用 `git clone` 之后，默认 origin 指向公开的基础仓库。派生业务项目首次推送前请确认目标仓库，避免将业务数据和改动提交到基础仓库。

## 许可

保留 [Better Admin MIT](LICENSE.Better-Admin)、[Nuxt UI Templates MIT](LICENSE) 和 [Noto Sans SC 字体许可](public/fonts/OFL.txt)。原有第三方组件与演示资源沿用各自许可。
