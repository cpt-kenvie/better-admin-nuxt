// 与独立基础版同样使用 Nuxt UI 4 和 nuxt-charts，纯 UI 样例无需数据库与外部图标服务。
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    '@pinia/nuxt',
    '@nuxtjs/i18n',
    '@vueuse/nuxt',
    'nuxt-charts'
  ],
  ssr: false,
  components: [{ path: '~/components', pathPrefix: false }],
  devtools: { enabled: false },
  app: {
    head: {
      htmlAttrs: { lang: 'zh-CN' },
      // 静态站和单文件预览都没有响应头配置，直接限制页面只读取本地资源。
      meta: [
        {
          'http-equiv': 'Content-Security-Policy',
          'content': [
            'default-src \'self\'',
            'script-src \'self\' \'unsafe-inline\'',
            'style-src \'self\' \'unsafe-inline\'',
            'img-src \'self\' data: blob:',
            'font-src \'self\' data:',
            'media-src \'self\' blob:',
            'worker-src \'self\' blob:',
            'connect-src \'self\'',
            'object-src \'none\'',
            'base-uri \'self\''
          ].join('; ')
        },
        { 'http-equiv': 'x-dns-prefetch-control', 'content': 'off' }
      ],
      link: [{ rel: 'icon', href: 'data:,' }]
    }
  },
  css: ['~/assets/css/main.css'],
  // 使用哈希导航，让同一份组件能导出成本机文件预览，真实项目保留自己的路由设置。
  router: { options: { hashMode: true } },
  colorMode: {},
  ui: { fonts: false },
  runtimeConfig: {
    public: {
      appName: '澄明 CRM',
      appDesc: '客户关系管理平台',
      apiBaseUrl: '',
      docsUrl: 'https://www.better-admin.cc',
      blogUrl: 'https://www.baiwumm.com'
    }
  },
  experimental: { appManifest: false, payloadExtraction: false },
  compatibilityDate: '2026-06-30',
  typescript: {
    tsConfig: { compilerOptions: { noUncheckedIndexedAccess: false } }
  },
  eslint: {
    config: { stylistic: { commaDangle: 'never', braceStyle: '1tbs' } }
  },
  i18n: {
    defaultLocale: 'zh-CN',
    locales: [
      { code: 'zh-CN', language: 'zh-CN', name: '简体中文' },
      { code: 'en', language: 'en', name: 'English' }
    ],
    strategy: 'no_prefix',
    vueI18n: 'vue-i18n.config.ts',
    detectBrowserLanguage: false
  },
  icon: {
    provider: 'none',
    serverBundle: false,
    clientBundle: {
      scan: { globInclude: ['app/**/*.{ts,vue}'] },
      // 动态菜单以纯名称提供图标，构建时需显式把这些图标打入客户端。
      icons: [
        'layout-dashboard',
        'users-round',
        'users',
        'building-2',
        'handshake',
        'clipboard-list',
        'notebook-pen',
        'briefcase-business',
        'id-card',
        'bell-ring',
        'calendar',
        'calendar-days',
        'settings-2',
        'list-checks',
        'chevrons-up-down',
        'check',
        'chevron-left',
        'chevron-right',
        'chevron-down',
        'chevron-up',
        'chevrons-left',
        'chevrons-right',
        'x',
        'minus',
        'menu',
        'search',
        'panel-left-close',
        'panel-left-open',
        'panel-left',
        'circle-x',
        'circle-check',
        'sun',
        'moon',
        'monitor',
        'arrow-up-down',
        'loader-circle',
        'arrow-up-right',
        'loader-2',
        'arrow-left',
        'arrow-right',
        'arrow-down',
        'arrow-up',
        'info'
      ].map(name => `lucide:${name}`)
    },
    fallbackToApi: false
  }
})
