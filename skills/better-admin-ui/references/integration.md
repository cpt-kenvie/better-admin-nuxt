# 路径二 · 沿用现有方案，从头实现业务 UI

随附 [Nuxt UI 前端样例](../assets/nuxt-ui/) 取自 Better Admin 的 Nuxt 版本。它可以单独构建，不需要 PostgreSQL。它使用原版布局、标签页、Nuxt UI 控件和偏好组件，客户字段、统计和菜单是本地示例。先决定复用哪些界面，再接入真实数据。

## 现有工程

- 先查看当前工程的框架版本、已有路由、布局、状态管理、主题、弹层容器与日期模型。用户已选择“按现有方案从头写”时，不拉全栈仓库，不变更后端和数据库，也不直接覆盖现有工程。
- 如果已有 Nuxt UI 4，优先复用目标项目布局。要复用整个基准外壳，按下面的依赖表移植所需组件，适配用户信息、菜单、通知、页面标题等边界。不要用示例的权限、路由或假数据替换现有系统。
- Vue 3 + Vite 可在已有 Nuxt UI 的项目中复用 Vue 模板结构，显式提供 Nuxt 自动导入的替代入口、Vue Router、组件和国际化依赖。另一种组件库或另一种框架则依现有组件 API 重建等价的布局、尺寸、弹层和状态，并与真实截图逐项比对。不得为局部页面单方面改变技术栈。
- 模板中的 `app/stores/auth-store.ts`、`app/lib/menu-fetch.ts`、`app/composables/use-permissions.ts`、`app/features/notice/notification-api.ts`、`app/features/crm/records.ts` 和 `app/features/dashboard/stats-api.ts` 是**原型数据接线**，不具备生产登录、权限、持久化或网络请求能力。将它们映射到目标项目现有服务。仅 UI 项目也不能误导用户认为后端已经接通。

## 组件依赖

| 目标 | 读取或复用 |
| --- | --- |
| 根布局 | [nuxt.config.ts](../assets/nuxt-ui/nuxt.config.ts)、[app.vue](../assets/nuxt-ui/app/app.vue)、[admin.vue](../assets/nuxt-ui/app/layouts/admin.vue)、[app.config.ts](../assets/nuxt-ui/app/app.config.ts) |
| 外观设置 | [ConfigDrawer.vue](../assets/nuxt-ui/app/components/layout/ConfigDrawer.vue)、同级 [prefs](../assets/nuxt-ui/app/components/layout/prefs/)、[设计状态](../assets/nuxt-ui/app/stores/design-theme-store.ts)、[初始化插件](../assets/nuxt-ui/app/plugins/design-theme.ts)、[主题逻辑](../assets/nuxt-ui/app/themes/) |
| 字体和样式 | [main.css](../assets/nuxt-ui/app/assets/css/main.css)、同目录 CSS、[本地字体](../assets/nuxt-ui/public/fonts/) |
| 标签保活 | [TagsBar.vue](../assets/nuxt-ui/app/components/layout/TagsBar.vue)、[KeepAliveOutlet.vue](../assets/nuxt-ui/app/components/layout/KeepAliveOutlet.vue)、`tabs-store`、`tabs-model`、`keepalive-cache`、`route-vt` 与对应路由映射 |
| 客户表格 | [表格组件目录](../assets/nuxt-ui/app/components/data-table/)、[客户列表](../assets/nuxt-ui/app/features/crm/CustomersPage.vue)、[控件规范](controls.md) |
| 国际化 | [语言资源](../assets/nuxt-ui/i18n/)、`app/i18n`、`app/plugins/i18n-bridge.ts`、语言 store 与 `UApp :locale` |

1. 按 [package.json](../assets/nuxt-ui/package.json) 核对版本。未确认迁移时沿用已有工程版本。在 `nuxt.config.ts` 中确认 `@nuxt/ui`、需要的 Pinia、i18n、VueUse、图表模块及全局 CSS 已启用。样例采用 `components.pathPrefix=false` 和 `@/` 指向 app 目录。未使用该约定时显式导入，不为此重配全项目。
2. 入口按 `@import "tailwindcss"`、`@import "@nuxt/ui"`、本地字体和项目样式的顺序加载。字体使用 `ui.fonts=false` 与本地 WOFF2，布局通过 `UApp` 提供 Toast、语言和弹层上下文。不要再叠加独立的色板 CSS 和全局 reset。
3. 预览采用纯客户端哈希路由便于离线演示。现有系统保留自身 SSR、路由、数据缓存策略和登录流程。涉及 SSR 时，把本地存储、系统外观监听与浏览器动画放在客户端生命周期。
4. 预览使用 `icon.provider='none'` 并预打包已知图标；新增动态名称时要补 `icon.clientBundle.icons`。完整服务端版本通过同源 Nitro 图标接口提供动态集合。不要把未打包的菜单图标、日期箭头或下拉勾选寄希望于外部 CDN。
5. 模板 `public/fonts` 两个分片分别包含 8,356 和 22,534 个字符映射。保留 CSS 的 `unicode-range`、顺序、`font-display: swap` 与 `font-weight: 100 900`。非根路径部署时核实资源 URL 和 MIME 类型。保留 [字体 OFL](../assets/nuxt-ui/public/fonts/OFL.txt)、[Better Admin MIT](../assets/nuxt-ui/LICENSE.Better-Admin) 与 [Nuxt UI Templates MIT](../assets/nuxt-ui/LICENSE)。

## 本地资源和请求反馈

静态预览通过 `nuxt.config.ts` 的内容安全策略约束脚本、样式、字体和图片来源。复用到已有系统时沿用其授权业务接口，保持界面资源本地化，不以开放公网通配符解决加载问题。图片使用 [来源检查](../assets/nuxt-ui/app/lib/local-image.ts)，无可用头像时显示姓名首字。前台请求接入 [进度条](../assets/nuxt-ui/app/lib/progress.ts) 时，在 `finally` 里配对释放计数，后台轮询单独处理。

## 空目录快速验证

只有用户已同意使用 Nuxt 前端起点时，复制 `assets/nuxt-ui/` 的内容到新的业务目录。不要在安装目录内构建或改写技能资源。可以在副本中运行以下命令。

```powershell
pnpm install --frozen-lockfile
pnpm typecheck
pnpm lint
pnpm build
pnpm dev
```

样例中 `build` 使用 `nuxt generate` 输出 `.output/public`。正式项目沿用既有发布方案。开发时可以只读模板中的页面、字段和弹层实现，逐个抽出当前需要的部分。移交前检查示例账号、数据、品牌、链接和演示逻辑是否已移除。
