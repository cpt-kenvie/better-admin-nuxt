import { describe, expect, it } from 'vitest'
import { localImageSrc } from '../local-image'

describe('页面图片仅从本地加载', () => {
  it.each(['/logo.svg', './face.webp', location.origin + '/profile.png?v=2', 'data:image/png;base64,AA=='])(
    '保留站内图片与内嵌图片 %s',
    (src) => {
      expect(localImageSrc(src)).toBe(src)
    }
  )

  it.each([null, undefined, '', ' ', 'https://images.example.com/face.png', '//images.example.com/a',
    '\\\\images.example.com\\a', 'https://[', 'data:text/html,hello'])(
    '不可用的图片使用组件首字占位 %s',
    (src) => {
      expect(localImageSrc(src)).toBeUndefined()
    }
  )
})
