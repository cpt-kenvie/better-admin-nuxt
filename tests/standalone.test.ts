import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { MENU_REQUIRED_PATHS } from '../app/lib/route-access'
import zh from '../i18n/locales/zh-CN/menu.json'
import en from '../i18n/locales/en/menu.json'
import { initialMenus, type InitialMenu } from '../scripts/initial-menus'

function collectMenus(items: InitialMenu[]): InitialMenu[] {
  return items.flatMap(item => [item, ...collectMenus(item.children ?? [])])
}

describe('独立应用资源', () => {
  it('所有需菜单授权的页面都有唯一初始化入口，含演示场和异常页', () => {
    const items = collectMenus(initialMenus)
    const paths = items.flatMap(item => item.to ? [item.to] : [])
    const expected = [...MENU_REQUIRED_PATHS, '/exception/403', '/exception/404', '/exception/500']

    expect(paths.sort()).toEqual(expected.sort())
    expect(new Set(items.map(item => item.key)).size).toBe(items.length)
    for (const item of items) {
      expect(Object.hasOwn(zh, `menu.${item.key}`)).toBe(true)
      expect(Object.hasOwn(en, `menu.${item.key}`)).toBe(true)
      if (item.to) {
        const page = resolve('app/pages/(authenticated)', `.${item.to}.vue`)
        expect(existsSync(page), item.to).toBe(true)
      }
    }
  })

  it('字体资源与许可均可由本仓库独立提供', () => {
    const css = readFileSync(resolve('app/assets/css/fonts.css'), 'utf8')
    const fonts = [...css.matchAll(/url\("\/fonts\/([^"]+\.woff2)"\)/g)]
    expect(fonts).toHaveLength(2)
    expect(css.match(/font-weight: 100 900/g)).toHaveLength(2)
    for (const [, name] of fonts) {
      const signature = readFileSync(resolve('public/fonts', name)).subarray(0, 4)
      expect(signature.toString('ascii')).toBe('wOF2')
    }
    expect(existsSync(resolve('public/fonts/OFL.txt'))).toBe(true)
  })
})
