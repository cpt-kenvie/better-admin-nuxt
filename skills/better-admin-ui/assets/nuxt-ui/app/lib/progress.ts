import { computed, ref, watch } from 'vue'

/**
 * 全局进度条状态机（响应式状态驱动）。
 *
 * api-client.ts 是非组件上下文，直接调用本模块的 progressStart /
 * progressStop 改写响应式状态；展示态 active 的变化由组件侧
 * progress-bridge.vue 经 watchProgress() 订阅并驱动 bprogress
 * （useProgress 需 inject Provider 上下文，无法在非组件模块直接调用）。
 *
 * 路由切换进度由 NuxtLoadingIndicator 承担（nuxt-plan §4 双轨拍板），
 * 本状态机只负责业务请求计数。
 *
 * 并发模型（统一状态机，对齐 React 端实现）：
 * - 展示态 = 「飞行中业务请求数 > 0」；
 * - 延时在订阅端管理，短请求结束或组件卸载时同步清理计时器。
 */

type ProgressActions = {
  start: (startPosition: number) => void
  stop: () => void
}

// ── 时序配置（单一来源；Vue 版 useProgress 不暴露 Provider 的时序 props，
//    无法从组件读取，故直接收敛在本状态机内）──

/** start 起始位置。 */
const START_POSITION = 0.3
/** 请求场景 start delay（防快接口闪条）。 */
const START_DELAY_MS = 200

/** 飞行中的业务请求数（api-client 引用计数）。 */
const pendingCount = ref(0)
/** 让视觉反馈与无障碍播报共用同一份请求计数。 */
export const progressActive = computed(() => pendingCount.value > 0)

/**
 * 每一批请求只保留一个待显示计时器。若把延时交给 bprogress，
 * 它的异步 stop 可能在下一批 start 后才执行，导致旧计时器失去引用。
 */
export function watchProgress(actions: ProgressActions): () => void {
  return watch(progressActive, (active, _, onCleanup) => {
    if (!active) return

    let started = false
    const timer = setTimeout(() => {
      started = true
      actions.start(START_POSITION)
    }, START_DELAY_MS)

    onCleanup(() => {
      clearTimeout(timer)
      if (started) actions.stop()
    })
  }, { immediate: true })
}

/** 业务请求开始（api-client 调用；引用计数，并发安全）。 */
export function progressStart() {
  pendingCount.value++
}

/** 业务请求结束（api-client 调用；最后一个请求结束才停进度条）。 */
export function progressStop() {
  pendingCount.value = Math.max(0, pendingCount.value - 1)
}
