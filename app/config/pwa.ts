import type { ModuleOptions } from '@vite-pwa/nuxt'
import process from 'node:process'
import { appDescription, appName } from '../constants/index'

const scope = '/'

export const pwa: ModuleOptions = {
  registerType: 'autoUpdate',
  scope,
  base: scope,
  manifest: {
    id: scope,
    scope,
    name: appName,
    short_name: appName,
    description: appDescription,
    // manifest 只能给单一静态值（无法按明暗切换），这里用 App 的浅色表层作为安装/启动基线；
    // 运行时（含已安装的独立窗口）的明暗适配由 app.vue 的动态 <meta name="theme-color"> 负责。
    theme_color: '#f8fafc',
    background_color: '#f8fafc',
  },
  workbox: {
    globPatterns: ['**/*.{js,css,html,txt,webp,png,ico,svg}'],
    navigateFallbackDenylist: [/^\/api\//],
    navigateFallback: '/',
    cleanupOutdatedCaches: true,
  },
  registerWebManifestInRouteRules: true,
  writePlugin: true,
  devOptions: {
    enabled: process.env.VITE_PLUGIN_PWA === 'true',
    navigateFallback: scope,
  },
}
