# 其他管理页面

这些页面在 [Nuxt 全栈仓库](https://github.com/cpt-kenvie/better-admin-nuxt) 中保留真实实现。走仅 UI 路径时可以直接按截图与组件规则实现，当前项目已有等价组件时复用。

| 业务 | Nuxt 源文件 | 样本与行为 |
| --- | --- | --- |
| 组织架构图谱 | `app/features/org/OrgChart.vue` 和 `OrgChartNode.vue` | [展开后](screens/base-org-chart.png)。点击卡片正文按部门跳转通讯录。底部展开按钮位置固定，允许超出底边，使用 nopan、nodrag 和事件隔离。保留当前缩放，必要时平移。Vue Flow 每次先登记可见节点，再写入父子连线，收起时同步移除后代连线。隐藏锚点仅水平居中，使线端贴合卡片边框。 |
| 区域或部门下的人员、客户 | `app/features/org/DirectoryPage.vue` 与 `DeptTreePanel.vue` | [左树右表](screens/base-directory.png)。1024px 起左侧 300px，右侧自适应，间距 16px。窄屏堆叠，选节点重置分页 |
| 字典、标签组 | `app/features/dicts/DictsPage.vue` | [类型和条目](screens/base-dicts.png)。左侧宽 280px，右侧工具栏与标准表格。切换类型后清空旧选中 |
| 公告、带时间的业务单 | `app/features/notice/NoticesPage.vue`、`NoticeFormDialog.vue` | [公告列表](screens/base-notices.png)。富文本、范围选择与日期时间组按功能启用，日期时间见[控件规范](controls.md) |
| 消息、连续阅读 | `app/features/notice/MyNoticesPage.vue` | 选中项、未读数与页码由原数据统一驱动。桌面列表宽约 360px，右侧阅读区独立滚动 |
| 个人设置 | `app/features/account/AccountPage.vue` | [账号设置](screens/base-account.png)。居中最大 672px，账号 / 安全分类，每个表单独立验证和保存 |
| 菜单、产品分类 | `app/features/menus/MenusPage.vue` | 缩进、展开、折叠及新增子项可用，叶节点对齐，操作遵循现有权限 |
| 登录 | `app/layouts/auth.vue`、`app/pages/(auth)/sign-in.vue` | [全栈登录页](screens/base-sign-in.png)。桌面左右分栏、网格底纹与柔光，手机收成品牌头和登录卡片。右上角语言和偏好入口共用。接真实登录要保留服务端鉴权 |
| 异常页 | `app/components/common/error-pages/` | [403](screens/base-error.png)。结果插画、问题说明和可执行的返回动作，原版同时保留独立与嵌入式错误页 |

对应的 CRM 变体可用区域树筛选客户、标签组维护分类、联系人和跟进内容通过右侧抽屉查看。看板、拖动商机阶段和销售漏斗属于用户具体需求，只有明确需要才增加。界面文案只面向业务用户。
