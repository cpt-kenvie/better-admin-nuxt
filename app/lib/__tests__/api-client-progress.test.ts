import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchApi } from '../api-client'
import { progressActive } from '../progress'

// 模拟一个等待取消的接口，验证计数由真实请求的完成路径释放。
function pendingFetch(_input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const signal = init?.signal
  if (!signal) throw new Error('缺少请求取消信号')

  return new Promise((_, reject) => {
    signal.throwIfAborted()
    signal.addEventListener('abort', () => reject(signal.reason), { once: true })
  })
}

describe('请求与顶部进度条', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('后台轮询仍在等待时，前台请求结束就释放进度条', async () => {
    const controller = new AbortController()
    vi.stubGlobal('fetch', vi.fn()
      .mockImplementationOnce(pendingFetch)
      .mockResolvedValueOnce(Response.json({ data: 1 })))
    const background = fetchApi('/unread', { signal: controller.signal, showProgress: false })
    expect(progressActive.value).toBe(false)

    const foreground = fetchApi('/overview')
    expect(progressActive.value).toBe(true)
    await expect(foreground).resolves.toBe(1)
    expect(progressActive.value).toBe(false)
    controller.abort()
    await expect(background).rejects.toMatchObject({ name: 'AbortError' })
  })

  it('页面离开时取消前台请求，进度条不会残留', async () => {
    vi.stubGlobal('fetch', pendingFetch)
    const controller = new AbortController()
    const request = fetchApi('/overview', { signal: controller.signal })
    controller.abort()
    await expect(request).rejects.toMatchObject({ name: 'AbortError' })
    expect(progressActive.value).toBe(false)
  })

  it('超时后释放计数，重试成功后也能正常收尾', async () => {
    vi.stubGlobal('fetch', vi.fn()
      .mockImplementationOnce(pendingFetch)
      .mockResolvedValueOnce(Response.json({ data: 2 })))
    await expect(fetchApi('/overview', { timeoutMs: 5 })).rejects.toMatchObject({ name: 'TimeoutError' })
    expect(progressActive.value).toBe(false)
    await expect(fetchApi('/overview')).resolves.toBe(2)
    expect(progressActive.value).toBe(false)
  })
})
