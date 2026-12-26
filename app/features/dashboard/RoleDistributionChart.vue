<script setup lang="ts">
import type { StatsRoleSlice } from '@/lib/api-types'

import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'

/**
 * 角色占比环形图（对齐 React 端 role-distribution-chart）：环形扇区 +
 * 圆心成员总数 + 图例列表。
 *
 * 图表用 nuxt-charts DonutChart：padAngle 2° 对齐 React recharts
 * `paddingAngle={2}`；内径比（30% 厚度）经容器实测后换算为 arcWidth 像素，
 * 对齐 recharts `innerRadius="70%"` 比例；圆心总数走组件 default slot。
 * 分段配色不逐段指定——组件回落到 `--vc-series-0..N`（theme.css 映射
 * --ui-primary / secondary / success / info / warning / error 等 Nuxt UI
 * 分类色 token，暗色自动适配），符合 AGENTS §21「直接使用 Nuxt UI 默认
 * Design Tokens」；React 端的主色色相轮转属 HeroUI 侧等价决策，视觉语义
 * （多色分类色）两端一致。
 * 图例用组件内置 Legend（圆点 + 角色名，legend-variant="circle"）：内置图例
 * 渲染在图表自身的 `.vue-chrts` 作用域内，`--vc-series-N` 取得到，圆点才有色；
 * 代价是内置 Legend 无 formatter / 无 content 插槽（3.0.0 源码与上游 main 一致），
 * 成员数不再出现在图例上，只在 Tooltip 与无障碍数据表里给。
 */

const props = defineProps<{ slices: StatsRoleSlice[] }>()

const { t } = useI18n()
const box = ref<HTMLElement | null>(null)
const { width, height } = useElementSize(box)

/** 有成员的角色才出扇区（零值扇区在图上不可见，图例一并隐藏） */
const sectors = computed(() => props.slices.filter(slice => slice.count > 0))

/** 内径比：React 基准 recharts innerRadius="70%"（厚度 = 外径 30%） */
const INNER_RATIO = 0.7

/**
 * nuxt-charts 3.3 已按扣除图例后的绘图区定位圆环和默认插槽。
 * 图例高度仅参与环宽计算，读数跟随插槽原点，避免图例换行时重复上移。
 * 首帧图例尚未挂载时先预留 96px。
 */
const LEGEND_RESERVE = 96
const legendHeight = ref(0)

/** 半径让出的图例带高（未实测前用估值兜底） */
const legendBand = computed(() => legendHeight.value || LEGEND_RESERVE)

/** 外径自适应容器（留 8px 边距），厚度按内径比换算为像素 */
const radius = computed(() =>
  Math.max(0, Math.min(width.value, Math.max(0, height.value - legendBand.value)) / 2 - 8)
)
const arcWidth = computed(() => Math.round(radius.value * (1 - INNER_RATIO)))

// 图例由 Teleport 异步插入，分别监听节点挂载和换行后的高度变化。
let boxEl: Element | null = null
let boxMo: MutationObserver | null = null
let legendEl: Element | null = null
let legendRo: ResizeObserver | null = null

function readLegendHeight() {
  legendHeight.value = legendEl
    ? Math.round(legendEl.getBoundingClientRect().height)
    : 0
}

function trackLegend() {
  const el = boxEl?.querySelector('.v-charts-legend-wrapper') ?? null

  if (el === legendEl) return
  legendEl = el
  legendRo ??= new ResizeObserver(readLegendHeight)
  legendRo.disconnect()
  if (!el) {
    legendHeight.value = 0
    return
  }
  legendRo.observe(el)
  readLegendHeight()
}

watch(
  box,
  (el) => {
    if (el === boxEl) return
    boxEl = el
    boxMo ??= new MutationObserver(trackLegend)
    boxMo.disconnect()
    if (el) boxMo.observe(el, { childList: true, subtree: true })
    trackLegend()
  },
  { flush: 'post' }
)

onBeforeUnmount(() => {
  boxMo?.disconnect()
  legendRo?.disconnect()
  boxMo = null
  boxEl = null
  legendRo = null
  legendEl = null
})

/** DonutChart categories：键为段名（nameKey 值），色不指定走 --vc-series-N */
const categories = computed(() =>
  Object.fromEntries(
    sectors.value.map(slice => [slice.roleName, { name: slice.roleName }])
  )
)

const total = computed(() =>
  props.slices.reduce((acc, slice) => acc + slice.count, 0)
)
</script>

<template>
  <div class="flex h-full min-h-0 flex-col">
    <div
      ref="box"
      class="role-donut-box relative min-h-40 w-full flex-1"
    >
      <DonutChart
        v-if="radius > 0 && sectors.length > 0"
        aria-hidden
        :arc-width="arcWidth"
        :categories="categories"
        :data="sectors"
        :height="Math.max(0, Math.round(height))"
        legend-variant="circle"
        name-key="roleName"
        :pad-angle="2"
        :radius="radius"
        tooltip-variant="frosted-glass"
        value-key="count"
      >
        <div class="flex flex-col items-center">
          <span class="text-highlighted text-2xl font-semibold tabular-nums">
            {{ total }}
          </span>
          <span class="text-muted text-xs">
            {{ t('features.dashboard.chart.totalMembers') }}
          </span>
        </div>
      </DonutChart>

      <!-- 分布为空时，使用表格通用空态文案。 -->
      <div
        v-else-if="radius > 0"
        class="text-muted absolute inset-0 grid place-items-center text-sm"
      >
        {{ t('common.datatable.empty') }}
      </div>
    </div>
  </div>
</template>
