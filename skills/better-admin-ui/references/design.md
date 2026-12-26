# 以 Nuxt 实际渲染为基准

[基础版控制台](screens/base-dashboard.png) · [组织图谱](screens/base-org-chart.png) · [基础版偏好设置](screens/base-prefs.png) · [CRM 工作台](screens/crm-home.png) · [深色](screens/crm-home-dark.png) · [手机](screens/crm-home-mobile.png)

原型和正式项目对照 `apps/nuxt` 及其独立版的 Nuxt UI 4.12.2 渲染。应用业务不同可以替换字段、按钮含义、数据、品牌与标识。保持组件库样式、布局层次、尺寸和交互。截图与抽象描述冲突时查看对应 Vue 组件和当前安装版本的生成主题。

## 管理外壳

- [admin.vue](../assets/nuxt-ui/app/layouts/admin.vue) 中使用 `UDashboardGroup unit="rem"`，左侧 `UDashboardSidebar collapsible`，右侧 `UDashboardPanel`。在默认 16px 根字号下，侧栏展开约 240px，折叠 64px。Nuxt UI 的桌面导航断点是 lg（1024px），以下由套件切换成可打开的面板。不要用固定桌面窄栏占据手机空间。
- 顶部品牌区使用 Logo、产品名和上下箭头。**侧栏内第一行是搜索**，可用 Ctrl/Cmd+K 打开 [命令面板](screens/crm-search.png)。中间使用 `UNavigationMenu` 的展开层级与竖线，当前页以主色文字、主色图标和轻底突出。底部贴边快捷链接及头像、姓名、邮箱下拉，链接与项目身份一致。
- 顶栏约 64px，左侧折叠按钮和面包屑，右侧按顺序排列通知、全屏、语言和油漆桶。标签行使用原版 `UDashboardToolbar` 与 `TagsBar`，内部高 40px，标签约 28px，激活态 `primary/subtle`，普通态 `neutral/outline`。固定控制台，支持关闭、切换、拖动、右键菜单和溢出横滚。
- 主区域在 `UDashboardPanel #body` 内滚动，窄屏 16px、常规 24px。表格横滚仅在其容器内。全屏图谱、阅读和结果页允许贴边。面包屑、标签、侧栏使用同一个可见菜单和当前路由。
- 全局默认色为 `primary: blue`、`neutral: slate`。使用 `bg-default`、`bg-elevated`、`text-highlighted`、`text-muted`、`border-default`、`ring-default`、`--ui-primary` 等语义变量。浅色主背景为白色，卡片使用 Nuxt UI 自身的细边、分隔和浅圆角。不要套用高阴影、大胶囊按钮和额外白底工具栏卡片。
- 中文、数字和表单使用自托管 Noto Sans SC 2.004。常规文字 14px，说明和图例 12px，卡片标题 16px，问候语 24px，指标 30px，数字等宽对齐。图标遵循 Lucide 的 `i-lucide-*`。默认 `--ui-radius` 为 0.25rem，`rounded-lg` 卡片实测约 8px。

## 右上角偏好设置

[原版浅色](screens/base-prefs.png) · [原版深色](screens/base-prefs-dark.png) · [CRM 手机抽屉](screens/crm-prefs-mobile.png)

直接复用 [ConfigDrawer](../assets/nuxt-ui/app/components/layout/ConfigDrawer.vue) 和 [prefs](../assets/nuxt-ui/app/components/layout/prefs/)。`USlideover` 从右侧打开，桌面约 448px，手机全宽。标题和关闭按钮固定在上方，选项区独立滚动，底部红色整行重置。不要用圆点条或自绘缩略图替换原版带文字的三列按钮。

| 设置 | 具体行为 |
| --- | --- |
| 主题色 | 三列带名称和圆点的 `UButton`。首次访问与重置默认 Blue，已有偏好照常保留。Black 加 17 个彩色选项，共 18 个。Black 随明暗反转；随机按钮避开当前选项 |
| 主题模式 | 跟随系统、浅色、深色。三个带图标的文字按钮，默认跟随系统 |
| 色彩模式 | 正常、灰色、色弱。必须将内联 SVG 的 `better-admin-color-weak` 定义保留在应用根部 |
| 主题动画方向 | 左到右、右到左、上到下、下到上，2 × 2 网格。默认左到右 |
| 页面切换动画 | 3 × 3。无动画、柔和淡化、视差推滑、浮现上升、纵深缩放、揭示展开、覆盖推入、圆形揭示、景深聚焦。默认视差推滑 |
| 页面切换速度 | 慢速、标准、快速。基准 420ms，倍率分别为 1.45、1、0.65 |
| 圆角 | 直角、小、中、大。`--ui-radius` 为 0 / 0.125 / 0.25 / 0.5rem，默认中档 |
| 显示多标签页 | 默认开启。只隐藏标签栏，不丢失已经打开的标签 |

用 `useDesignThemeStore`、`useColorMode`、`plugins/design-theme.ts` 管理首次渲染、刷新恢复、随机和重置。主题变化作用于整页，页面转场仅对 `.route-vt-main` 生效。遵循减少动态效果，浏览器不支持 View Transition 时业务操作仍须完成。

## 工作台

以 [DashboardPage](../assets/nuxt-ui/app/features/dashboard/DashboardPage.vue) 及同级组件为基准，宽度最大 1280px，居中，行间距 24px，同排间距 16px。

1. `WelcomeBanner` 使用 `UCard`，问候语、副标题、日期与上下文信息两枚 Badge，右侧一个实心主操作和两个中性描边操作。保留原样式的低透明度光晕和圆环。没有真实天气时可换成今日待办等业务摘要。
2. 四张 [KpiCard](../assets/nuxt-ui/app/features/dashboard/KpiCard.vue) 使用卡头和分隔线，上方为图标、标题与右侧角标，下方为 NumberFlow 数字和可选迷你曲线。默认 1 列，640px 起 2 列，1280px 起 4 列。没有序列时不造趋势。
3. 1024px 起按 2∶1 分栏的趋势和分布卡，保留图表卡头、`UTabs`、小结带和 nuxt-charts 的 `AreaChart`、`DonutChart`。7 天 / 30 天切换使用同一数据源，计算合计和均值。[环心数字](screens/base-donut-narrow.png) 直接置于 DonutChart 默认插槽。nuxt-charts 3.3 已根据图例计算圆心，不再额外向上平移文字。图例折成多行时仍需居中，空数据展示空态。
4. 768px 起最近动态与公告或待办平分两列。入口只指向实际存在且有权限的页面。加载时先显示等高骨架，错误时提供重试。不要把工作台装饰应用到每个列表。
