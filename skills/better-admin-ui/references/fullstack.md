# 路径一 · 使用独立 Nuxt 全栈基础版

**公开仓库** [cpt-kenvie/better-admin-nuxt](https://github.com/cpt-kenvie/better-admin-nuxt)。默认取 main，并记录实际提交。技能 2.0.4 的验证基线是 [de78292](https://github.com/cpt-kenvie/better-admin-nuxt/commit/de78292a5dccd8c0f292141d0e5957ca36ad9032)。上游为 Better Admin v1.3.0 的 `apps/nuxt`。如当前仓库已是该基础版或其派生应用，先核对版本与已有改动，不重复克隆。

## 启动前

- 这一路径适合需要真实登录、权限、后端服务和数据库的项目。保留 Nuxt 4、Nuxt UI 4、Nitro、PostgreSQL、Drizzle、Pinia、Vue Query、nuxt-charts、i18n 和原 UI。目录根就是应用。完整业务模块和演示场都在，只有用户明确要求精简时才裁剪。
- 先检查目标目录、Git 状态和现有远端。对未初始化或空目录，可在父目录执行下列命令，目录名按新的业务项目替换。非空目录禁止直接覆盖。要把全栈版并入已有系统时先对齐边界，特别是鉴权、API、路由与数据库。
- 公开仓库无需 GitHub 账号或令牌。网络受限时优先核对已有副本或用户提供的源码包。若无法取得源码，说明具体原因，不擅自改用仅 UI 路径。

```powershell
git clone https://github.com/cpt-kenvie/better-admin-nuxt.git sales-admin
Set-Location sales-admin
git rev-parse HEAD
pnpm install --frozen-lockfile
```

按仓库 `package.json` 确定 Node 与 pnpm 版本。此基线最低 Node 22.18，pnpm 12.3.4。新项目如果只需取代码，完成这一步就停在授权边界，不自动改远端、创建业务仓库或推送。需要派生时明确新项目的远端目的地，避免把业务代码误推至基础仓库。

## 数据与运行

1. 按仓库 `README.md`、`.env.example` 与实际部署环境配置。仅在没有旧文件时复制 `.env.example` 为 `.env`。保留已有配置，不在对话或日志中回显敏感内容。公开配置只有 `NUXT_PUBLIC_*`。
2. PostgreSQL 连接由 `DATABASE_URL` 指定。优先验证服务端证书，只有本机无 TLS 的独立开发库才考虑 `DATABASE_SSL=false`。首次初始化用直连或会话连接池。登录配置需要服务端 `JWT_SECRET`，刷新密钥推荐使用独立的 `JWT_REFRESH_SECRET`。首次管理员口令由 `SEED_ADMIN_PASSWORD` 提供，不设公共默认密码。
3. **拉取源码不代表允许修改现有数据库。** 仅在用户已指定的新空库、已授权的目标或任务隔离临时库上运行 `pnpm db:init`。该命令应用 11 份历史迁移并写入管理员、角色、菜单与字典。已有用户时跳过种子，迁移本身仍可能改表。旧库先核对环境、备份与迁移记录。初始化失败先看建表和种子哪个阶段出错，再决定是否重试。
4. 常规开发 `DEMO_MODE=false`。仅专用演示空库可在首次初始化前设为 true，以创建演示访问身份和只读模式。头像上传依赖 Supabase Storage，`pnpm storage:init` 会创建公开读取的头像桶，需有配置和授权才执行。日志清理命令会删除数据，不能作为验证步骤。
5. `pnpm dev` 默认运行在本机 3001 端口。测试新实例时使用空闲端口。使用 `pnpm check-locales`、`pnpm check:api-types`、`pnpm typecheck`、`pnpm lint`、`pnpm test`、`pnpm build` 进行适用验证。接口校验会重新生成类型，有工作区改动时先保护用户修改。生产服务从 `.output/server/index.mjs` 运行，需要 HTTPS 和服务端环境变量。

## 复用入口

页面只自动加载同源或内嵌资源，保留 `nuxt.config.ts` 的资源策略与本地图标集合。服务端的 Supabase 头像存储保持独立。展示前通过 `app/lib/local-image.ts` 检查来源，外链头像只显示首字。概览查询共用一个只读事务，页面离开时取消查询，超时后允许手动重试。

| 要做的事 | 仓库文件 |
| --- | --- |
| 布局、搜索、标签、用户菜单 | `app/layouts/admin.vue`、`app/components/layout/` |
| 偏好、字体和色彩 | `app/components/layout/ConfigDrawer.vue`、`app/stores/design-theme-store.ts`、`app/themes/`、`app/assets/css/` |
| 工作台、增删改查 | `app/features/dashboard/`、`app/features/users/UsersPage.vue`、`app/components/data-table/` |
| 下拉与日期 | `app/features/users/UserFormDialog.vue`、`app/features/notice/NoticeFormDialog.vue` 和 [展开状态规范](controls.md) |
| 服务端、类型与数据库 | `server/api/`、`server/lib/`、`server/db/`、`openapi/openapi.yaml`、`drizzle/`、`scripts/initial-menus.ts` |

新业务页复用现有布局、主题、鉴权、菜单和表格组件。不要将随附 UI 样例的静态身份、内存数据或哈希路由复制到全栈应用。基础版真实截图见 [控制台](screens/base-dashboard.png)、[登录](screens/base-sign-in.png)、[用户管理](screens/base-users.png)、[偏好](screens/base-prefs.png)。
