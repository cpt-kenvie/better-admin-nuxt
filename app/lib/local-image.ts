/**
 * 后端和持久化用户信息可能带外链头像。渲染前按浏览器的 URL 规则判定来源，
 * 不改动原始业务数据。没有可用地址时让头像组件直接显示姓名首字。
 */
export function localImageSrc(source?: string | null): string | undefined {
  if (!source?.trim()) return
  if (/^data:image\/(?:png|jpeg|webp|gif|avif);base64,/i.test(source)) return source
  if (typeof document === 'undefined') return

  const base = document.baseURI
  if (!URL.canParse(source, base)) return
  const url = new URL(source, base)
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return
  if (url.origin === location.origin) return source
}
