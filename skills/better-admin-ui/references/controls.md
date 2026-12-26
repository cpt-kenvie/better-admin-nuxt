# 下拉框和日期选择器

下面的基准来自 Nuxt UI 4.12.2 的实际渲染。先展开原版截图，再查看目标页面展开后的效果。只给输入框外壳加圆角会遗漏焦点、选择和弹出层。

| 控件 | 先看实际显示 | 对应实现 |
| --- | --- | --- |
| 状态筛选，可清空 | [桌面](screens/crm-filter.png) · [手机](screens/crm-filter-mobile.png) | [CustomersPage.vue](../assets/nuxt-ui/app/features/crm/CustomersPage.vue) 的 `USelectMenu` |
| 紧凑单选 | [原版在职状态](screens/base-select.png) · [深色](screens/base-select-dark.png) | 全栈版 `UserFormDialog.vue` 的 `USelect` |
| 客户表单选择 | [浅色](screens/crm-select.png) · [手机深色](screens/crm-select-dark-mobile.png) | [CustomerFormDialog.vue](../assets/nuxt-ui/app/features/crm/CustomerFormDialog.vue) |
| 负责人搜索 | [输入关键字与候选列表](screens/crm-search-select.png) | 同一客户表单的 `USelectMenu`，键盘上下移动、回车确认 |
| 日历浮层 | [原版](screens/base-calendar.png) · [原版深色](screens/base-calendar-dark.png) | [BusinessDate.vue](../assets/nuxt-ui/app/components/common/BusinessDate.vue) |
| 下次跟进日期 | [浅色](screens/crm-calendar.png) · [深色](screens/crm-calendar-dark.png) · [手机](screens/crm-calendar-mobile.png) | 分段日期输入、日历按钮、Popover、Calendar 共同使用一个值 |

## 首先确认样式入口

- Nuxt 的 `nuxt.config.ts` 注册 `@nuxt/ui`，全局 `css` 指向 `~/assets/css/main.css`。入口先导入 `tailwindcss`，再导入 `@nuxt/ui`，随后加载字体、主题过渡和页面样式。根组件必须有 `UApp`。全局样式不能仅在某个 SFC 的 `scoped` 中导入。
- 核对安装版本、实际组件、生成主题文件 `.nuxt/ui/select.ts`、`select-menu.ts`、`input-date.ts`、`calendar.ts`、`popover.ts`。控件未解析、主题缺失或 CSS 顺序有误时，先修接入。避免套一层假框、原生 `select`、`input type="date"` 或只加一个日历图标来交付。
- 组件内容常被 Portal 挂到 body。自定义变量应存在于根作用域或实际浮层容器上。排查全局 reset、`button/input` 覆盖、组件样式被裁剪、对话框叠层、父级 `overflow`、`transform`、固定定位与弹出方向。优先用组件 `ui` 槽、`content` 对齐、碰撞避让和 Portal 接口，不靠全局强制覆盖 z-index。
- 其他框架使用已安装组件库的 Select、Combobox、DatePicker 和对应弹层主题包。核对弹层容器、语言包、样式导入、主题变量、焦点环与定位。只有用户明确要求原生控件时才遵循其选择。

## 选择合适的控件

| 场景 | Nuxt UI 用法 |
| --- | --- |
| 固定少量选项、分页容量、启停状态 | `USelect`。单值模型，数组也可显式用 `label-key`、`value-key` 适配后端枚举 |
| 可清空筛选或搜索、负责人、长列表 | `USelectMenu`。短列表可传 `:search-input="false"`，需要搜索则保留搜索框。清空后恢复全部结果与第一页 |
| 角色、标签、多个成员 | `USelectMenu multiple`。值为 ID 数组，区分暂无可选、加载、无匹配和禁用 |
| 组织层级 | 复用全栈版 `app/features/org/DeptTreeSelect.vue` 或 `DeptLeaderSelect.vue`，显示层级与当前路径，回传 ID |
| 行尾更多、批量命令 | `UDropdownMenu` 配进入动作的按钮，危险项明确标红。操作菜单与表单取值分开 |

```vue
<UFormField label="负责人" name="ownerId">
  <USelectMenu
    v-model="state.ownerId"
    :items="owners"
    label-key="name"
    value-key="id"
    placeholder="选择负责人"
    aria-label="负责人"
    class="w-full"
    clear
  />
</UFormField>
```

触发器使用组件默认描边、底色、右侧箭头、清除图标和主题焦点环。表单内 `w-full`，工具栏筛选常用 `w-36`。打开后对齐触发器，长内容可滚动，选中项有勾选标记，悬停和键盘高亮分明，禁用项不可选择。不能出现透明背景、箭头缺失、被遮罩盖住或只见空白选项。

## 日期、范围与时间

- 纯日期使用 `CalendarDate`。业务边界是 `YYYY-MM-DD` 或项目允许的空值。使用 `parseDate` 和 `.toString()` 在边界转换，避免将纯日期转成 UTC 时间戳而出现前后偏一天。无效日期明确校验，别默默换成今天。
- 直接复制 [BusinessDate.vue](../assets/nuxt-ui/app/components/common/BusinessDate.vue) 可得到分段日期、右侧日历入口和与输入框共用模型的 `UCalendar`。其结构取自原版入职日期，`UPopover` 锚定最后一个输入段，`UCalendar` 放 `#content`，使用 `p-2`。空值、禁用、回填与实际表单模型保持一致。
- 需要日期和时间时沿用全栈版 `app/features/notice/NoticeFormDialog.vue`，用 `UFieldGroup` 组合 `UInputDate` 和 `UInputTime`，按现有 API 约定及业务时区合成时间。日期范围让 `UInputDate range` 与 `UCalendar range` 共享相同起止值，窄屏显示一个月，校验先后与可选区间。
- 面板应有不透明表面、边界、阴影、月份标题和年月切换。今天与选中日可区分，首尾跨月日期弱化。支持键盘分段编辑、选择、清空与取消后恢复。弹窗内先 Esc 关闭最上层控件，点击日期不应提交外层表单。

```vue
<UFormField label="下次跟进日期" name="followUp">
  <BusinessDate v-model="state.followUp" label="下次跟进日期" />
</UFormField>
```

## 逐项实测

1. 在实际列表点击筛选，选择、搜索、清除，检查值、第一页和空态。实际点击行更多菜单，确认操作可执行。
2. 打开新增或编辑弹窗，展开普通单选、可搜索选择器和日期面板。观察层次并记录弹层已展开的截图。检查 disabled、focus、hover、选中、placeholder、错误与无匹配。
3. 切换月份，选定日期，保存，再打开详情及编辑核对同一日期。测试取消不写入、空值、跨月及范围边界。操作可用键盘完成，Esc 后焦点返回触发器。
4. 在浅色、深色和 390px 复测。短屏或靠近底边时日历自动翻转或可以滚动访问，面板不会被表格、抽屉或遮罩截断。看不到展开层、没有实际数据或尚未验证时，在交付中明确指出。
