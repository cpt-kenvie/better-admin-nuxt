<script setup lang="ts">
import type { DeptTreeNode } from '@/lib/api-types'
import { Handle, Position } from '@vue-flow/core'
import { computed } from 'vue'

import { CHART_NODE_HEIGHT, CHART_NODE_WIDTH } from './org-chart-layout'
import { localImageSrc } from '@/lib/local-image'

/**
 * 组织架构图谱自定义节点（只读卡片，企业级视觉，对应 React 端
 * org-chart-node.tsx；经 VueFlow 的 #node-dept 插槽渲染）。
 *
 * - 使用 UCard / UAvatar / UBadge / UTooltip / UButton 复合组件；
 * - 尺寸固定（CHART_NODE_WIDTH/HEIGHT），是手写树布局正确性的前提；
 * - 卡片为底部按钮的定位容器，允许按钮跨出边框，悬停时不移动点击区域；
 * - 展开按钮独立接收指针与键盘事件，避免触发画布平移或节点跳转；
 * - 节点点击（跳转通讯录）由 VueFlow 的 @node-click 统一处理；
 * - Handle 隐藏（只读图谱无连线交互，仅作连线锚点）；
 * - 停用组织整卡去饱和 + 降透明（沿用组织树置灰语义）。
 */
export interface DeptNodeData {
  dept: DeptTreeNode
  /** 直接下级组织数（折叠时按钮展示 +N，底部行展示归属） */
  childCount: number
  isCollapsed: boolean
  /** 有下级组织才显示折叠按钮 */
  expandable: boolean
}

const props = defineProps<{
  data: DeptNodeData
}>()

const emit = defineEmits<{ toggle: [id: string] }>()

const { t } = useI18n()

const dept = computed(() => props.data.dept)
const isDisabled = computed(() => dept.value.status === 'disabled')
const statusLabel = computed(() =>
  isDisabled.value
    ? t('features.depts.status.disabled')
    : t('features.depts.status.enabled')
)

const footerLine = computed(() =>
  props.data.childCount > 0
    ? t('features.chart.childCountLine', { count: props.data.childCount })
    : t('features.chart.leafNode')
)
</script>

<script lang="ts">
export default { name: 'OrgChartNode' }
</script>

<template>
  <UCard
    :class="[
      'relative cursor-pointer overflow-visible gap-2 transition-shadow duration-200 hover:shadow-md',
      { 'opacity-50 saturate-0': isDisabled }
    ]"
    :style="{
      width: `${CHART_NODE_WIDTH}px`,
      height: `${CHART_NODE_HEIGHT}px`
    }"
  >
    <!-- Vue Flow 从锚点外沿连线。仅水平居中，让上下锚点外沿紧贴卡片边框。 -->
    <Handle
      :is-connectable="false"
      :position="Position.Top"
      style="visibility: hidden; transform: translateX(-50%)"
      type="target"
    />
    <Handle
      :is-connectable="false"
      :position="Position.Bottom"
      style="visibility: hidden; transform: translateX(-50%)"
      type="source"
    />

    <!-- 头部：组织名称（截断时 Tooltip 全名）+ 状态标签 -->
    <div class="flex min-w-0 flex-row items-center gap-2">
      <UTooltip
        :text="dept.name"
        :delay-duration="0"
      >
        <span class="min-w-0 truncate text-[13px] font-semibold">
          {{ dept.name }}
        </span>
      </UTooltip>
      <UBadge
        :color="isDisabled ? 'neutral' : 'success'"
        :label="statusLabel"
        class="ms-auto shrink-0"
        size="sm"
        variant="soft"
      />
    </div>

    <!-- 负责人区：圆形头像（有头像显示图片，无头像显示首字）+ 姓名 / 编码两行 -->
    <div class="min-w-0">
      <UTooltip
        v-if="dept.leaderName"
        :text="t('features.chart.leaderLabel', { name: dept.leaderName })"
        :delay-duration="0"
      >
        <div class="flex min-w-0 cursor-default items-center gap-2.5">
          <UAvatar
            :alt="dept.leaderName"
            :src="localImageSrc(dept.leaderAvatar)"
            :text="dept.leaderName.charAt(0)"
            aria-hidden
            class="shrink-0"
            size="sm"
          />
          <div class="flex min-w-0 flex-col justify-center">
            <span class="truncate text-xs font-semibold">
              {{ dept.leaderName }}
            </span>
            <span
              v-if="dept.code"
              class="text-muted truncate font-mono text-[11px] leading-4"
            >
              {{ dept.code }}
            </span>
          </div>
        </div>
      </UTooltip>
      <div
        v-else
        class="text-muted flex items-center gap-2 text-xs"
      >
        <UIcon
          aria-hidden
          class="size-3.5 shrink-0 opacity-60"
          name="i-lucide-user-round"
        />
        <span class="truncate">{{ t("features.chart.noLeader") }}</span>
      </div>
    </div>

    <!-- 底部：归属信息（下级数 / 末级标记） -->
    <div class="text-muted flex items-center gap-1 text-xs">
      <UIcon
        aria-hidden
        class="size-3 shrink-0"
        name="i-lucide-network"
      />
      <span class="truncate">{{ footerLine }}</span>
    </div>

    <!-- nopan 和 nodrag 将悬浮按钮从 Vue Flow 的画布手势中排除。 -->
    <UButton
      v-if="data.expandable"
      :aria-expanded="!data.isCollapsed"
      :aria-label="
        t(
          data.isCollapsed
            ? 'features.chart.node.expand'
            : 'features.chart.node.collapse'
        )
      "
      class="nopan nodrag border-default bg-default absolute bottom-0 left-1/2 z-10 h-7 min-w-7 -translate-x-1/2 translate-y-1/2 cursor-pointer gap-0.5 rounded-full px-2 shadow-sm"
      color="neutral"
      size="sm"
      variant="ghost"
      type="button"
      @keydown.enter.stop
      @keydown.space.stop
      @click.stop="emit('toggle', dept.id)"
    >
      <UIcon
        :name="
          data.isCollapsed ? 'i-lucide-chevron-down' : 'i-lucide-chevron-up'
        "
        aria-hidden
        class="size-3.5"
      />
      <span
        v-if="data.isCollapsed && data.childCount > 0"
        class="text-xs tabular-nums"
      >
        {{ data.childCount }}
      </span>
    </UButton>
  </UCard>
</template>
