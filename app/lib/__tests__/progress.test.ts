import { nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { progressActive, progressStart, progressStop, watchProgress } from '../progress'

describe('业务请求进度条', () => {
  const start = vi.fn()
  const stop = vi.fn()
  let dispose: () => void

  beforeEach(() => {
    vi.useFakeTimers()
    dispose = watchProgress({ start, stop })
  })

  afterEach(() => {
    dispose()
    while (progressActive.value) progressStop()
    vi.useRealTimers()
    vi.clearAllMocks()
  })

  it('刷新时连续两批快请求都结束后，旧计时器不会再拉起进度条', async () => {
    for (let i = 0; i < 2; i++) {
      progressStart()
      await nextTick()
      vi.advanceTimersByTime(90)
      progressStop()
      await nextTick()
    }
    vi.advanceTimersByTime(500)
    expect(start).not.toHaveBeenCalled()
    expect(stop).not.toHaveBeenCalled()
  })

  it('并发请求共用一条进度，最后一个请求结束才收尾', async () => {
    progressStart()
    progressStart()
    await nextTick()
    vi.advanceTimersByTime(200)
    expect(start).toHaveBeenCalledExactlyOnceWith(0.3)
    progressStop()
    await nextTick()
    expect(stop).not.toHaveBeenCalled()
    progressStop()
    await nextTick()
    expect(stop).toHaveBeenCalledTimes(1)
    expect(progressActive.value).toBe(false)
  })

  it('卸载时取消待显示的计时器，重新挂载后跟踪仍在进行的请求', async () => {
    progressStart()
    await nextTick()
    dispose()
    vi.advanceTimersByTime(300)
    expect(start).not.toHaveBeenCalled()
    dispose = watchProgress({ start, stop })
    vi.advanceTimersByTime(200)
    expect(start).toHaveBeenCalledTimes(1)
    dispose()
    expect(stop).toHaveBeenCalledTimes(1)
  })
})
