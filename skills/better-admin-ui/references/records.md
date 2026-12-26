# 数据表格、表单和详情

[基础版用户管理](screens/base-users.png) · [CRM 列表](screens/crm-list.png) · [手机](screens/crm-list-mobile.png) · [列设置](screens/crm-columns.png) · [新增客户](screens/crm-create.png) · [详情抽屉](screens/crm-detail.png)

参考代码集中在 [data-table](../assets/nuxt-ui/app/components/data-table/)、[客户页面](../assets/nuxt-ui/app/features/crm/CustomersPage.vue)、[客户表单](../assets/nuxt-ui/app/features/crm/CustomerFormDialog.vue) 和 [详情](../assets/nuxt-ui/app/features/crm/CustomerDetail.vue)。全栈应用优先复用现有 `app/features/users/UsersPage.vue`、`app/composables/use-list-query.ts` 和 `app/lib/list-store.ts`，其数据源是后端分页接口。

## 组合顺序

1. 页面容器 `flex w-full min-w-0 flex-col gap-4`。顶部面包屑和多标签已经表示位置，列表从工具栏开始。原版没有额外的大标题、说明、指标条、工具栏卡片、表格外框卡片。
2. [DataTableToolbar](../assets/nuxt-ui/app/components/data-table/DataTableToolbar.vue) 默认插槽从左到右组合 `UInput` 搜索、`USelectMenu` 筛选、`DataTableSearchReset`、`UButton variant="outline"` 新增。每个控件保持组件库高度，常见 32px，间隔 8px。右侧为 actions 插槽和列设置。窄屏允许换行，控件和弹层细节见 [下拉与日期](controls.md)。
3. [DataTable](../assets/nuxt-ui/app/components/data-table/DataTable.vue) 通过 Nuxt UI 的 `UTable` 渲染。表头淡底、单层行分隔、首列复选、名称与次要信息两行，状态用 `UBadge variant="soft"`，末列 `UDropdownMenu` 收纳动作。长内容截断时在详情或提示中可查看全文。危险项用 error，权限不可用时隐藏或禁用。
4. 底部 [DataTablePagination](../assets/nuxt-ui/app/components/data-table/DataTablePagination.vue) 左侧范围和总数、中间 `UPagination`、右侧 `USelect` 每页数量。默认 10，可选 10、20、30、40、50，真实接口优先。手机分页分行，宽表格用组件自己的容器横向滚动。
5. [DataTableBulkActions](../assets/nuxt-ui/app/components/data-table/DataTableBulkActions.vue) 在选中后底部居中浮动，显示数量、权限允许的操作和清除按钮。列表末尾预留可滚动空间。默认当前页全选。切换筛选和分页时清理旧选中，跨页选择需有明确业务要求。
6. 页面级放表单、关联详情、确认框。不要给每一行挂整套浮层。参考 [CustomerSheets](../assets/nuxt-ui/app/features/crm/CustomerSheets.vue)。表单用 `UModal + UForm + UFormField`，宽度约 512px，短字段 640px 以上两列，手机单列。取消在左、提交在右，校验紧跟字段，提交中防重复。敏感变更明确影响，删除可用 [ConfirmDialog](../assets/nuxt-ui/app/components/common/ConfirmDialog.vue) 的关键字确认。只读详情和复杂关联操作用 `USlideover`。

## 必须保持的交互

- 数据层和 `UTable` 使用相同的稳定 `getRowId`。表格桥接 `rowSelection`、`columnVisibility`、`columnOrder` 三种状态，列菜单和批量操作读取同一实例。原版列设置用 `UPopover`、`UCheckbox` 与拖动手柄，保留至少一列可见。按真实用户 ID 和完整路由隔离列设置，不把查询参数写入键。列隐藏后仍需显示正确的中文列名。
- 搜索支持 Enter，区分输入草稿与已提交条件。筛选变化回到第一页；重置清空全部条件；分页、排序和筛选均驱动真实查询。删除末页最后一行后回到有效页。仅 UI 原型可用本地集合，实际项目不能用渲染第一页冒充服务端全量搜索。
- 首屏真实表头和 6 行骨架，刷新保留旧行并在表格内出现半透明加载遮罩。请求失败时隐藏旧行和分页，给出重试。成功但空时使用 `UEmpty`，有筛选条件则提供重置入口。权限、失败、无结果要能区分。
- 表单只有确认后才更新列表，取消不污染原对象。日期、下拉、选择面板需要真正展开验证，包含编辑回填、服务端报错后保留草稿、键盘导航和窄屏定位。
- 真实接口和授权以当前项目为准。样例身份、批量删除关联行为、无网络加载和本地商机字段均不代表生产业务规则。
