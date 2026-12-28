import DOMPurify from 'dompurify'
import { localImageSrc } from '@/lib/local-image'

/**
 * 公告富文本 HTML 消毒（渲染端，契约 v1.7.0，对齐 React 端 sanitize.ts）。
 *
 * 公告内容由 Tiptap 编辑（schema 白名单过滤），但公告接口可被直接调用
 * 写入任意 HTML——渲染前必须经 DOMPurify 消毒，阻断存储型 XSS
 * （去除 script/事件属性/javascript: 协议等，仅保留常规富文本标签）。
 */
export function sanitizeNoticeHtml(html: string): string {
  const content = DOMPurify.sanitize(html, {
    RETURN_DOM: true,
    USE_PROFILES: { html: true },
    FORBID_TAGS: ['style', 'form', 'input', 'iframe', 'video', 'audio', 'source', 'track', 'link'],
    FORBID_ATTR: ['style', 'onerror', 'onload', 'onclick', 'srcset', 'background', 'poster', 'ping']
  })

  // 先在离线文档中过滤图片，再插入页面。保留正常超链接供用户主动打开。
  for (const image of content.querySelectorAll('img')) {
    if (!localImageSrc(image.getAttribute('src'))) image.replaceWith(image.alt)
  }

  return content.innerHTML
}
