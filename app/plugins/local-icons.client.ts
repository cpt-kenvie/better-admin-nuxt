import { addAPIProvider } from '@iconify/vue'

/**
 * 当前 Iconify 客户端有两个默认远程端点，Nuxt Icon 仅识别其中一个的默认配置。
 * 显式指定同源地址，让运行时新增的数据库菜单图标也通过 Nitro 的本地集合加载。
 */
export default defineNuxtPlugin(() => {
  const { baseURL } = useRuntimeConfig().app
  const prefix = baseURL.replace(/\/$/, '')
  addAPIProvider('', { resources: [`${prefix}/api/_nuxt_icon`] })
})
