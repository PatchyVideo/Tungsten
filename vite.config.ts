import path from 'node:path'
import vue from '@vitejs/plugin-vue'
import simpleGit from 'simple-git'
import UnoCSS from 'unocss/vite'
import AutoImport from 'unplugin-auto-import/vite'
import { HeadlessUiResolver } from 'unplugin-vue-components/resolvers'
import Components from 'unplugin-vue-components/vite'
import { defineConfig } from 'vite'
import vueDevTools from 'vite-plugin-vue-devtools'
import { VueRouterAutoImports } from 'vue-router/unplugin'
import VueRouter from 'vue-router/vite'
import { version } from './package.json'

// https://vite.dev/config/
export default defineConfig(async ({ mode }) => {
  const data = {
    mode,
    isDev: mode !== 'production',
    isProd: mode === 'production',
    version,
    gitLatest: (await simpleGit().log({ maxCount: 1 })).latest || { hash: 'unknown', date: new Date().toISOString() },
    date: new Date(),
  }

  return defineConfig({
    resolve: {
      alias: {
        '@': path.resolve(__dirname, 'src'),
      },
    },
    define: {
      '__DEV__': JSON.stringify(mode !== 'production'),
      'import.meta.env.VITE_APP_VERSION': JSON.stringify(version),
      'import.meta.env.VITE_COMMIT_HASH': JSON.stringify(data.gitLatest.hash),
      'import.meta.env.VITE_APP_BUILDTIME': JSON.stringify(data.date.toISOString()),
    },
    server: {
      proxy: {
        // 开发时把 /be 反代到后端，使请求同源化，绕开后端 OPTIONS 预检 405 导致的跨域失败。
        // 生产环境同样使用 /be，需要部署层的反向代理把 /be 转发到后端。
        '/be': {
          target: 'https://patchyvideo.com',
          changeOrigin: true,
        },
      },
    },
    plugins: [
      VueRouter({
        dts: 'src/route-map.d.ts',
      }),
      vue(),
      UnoCSS(),
      AutoImport({
        imports: [
          'vue',
          '@vueuse/core',
          VueRouterAutoImports,
          {
            '@vue/apollo-composable': [
              'useQuery',
              'useLazyQuery',
              'useMutation',
            ],
            'graphql-tag': [
              'gql',
            ],
            'nprogress': [
              ['default', 'NProgress'],
            ],
            'vue-toastification': ['useToast'],
          },
          {
            from: '@/graphql',
            imports: ['Query', 'schema'],
            type: true,
          },
        ],
        dts: true,
        dirs: [
          'src/apis/**',
          'src/composables/**',
          'src/utils/**',
          'src/stores',
        ],
        vueTemplate: true,
        eslintrc: {
          enabled: true,
        },
      }),
      Components({
        resolvers: [
          HeadlessUiResolver({ prefix: 'H' }),
        ],
      }),
      vueDevTools(),
    ],
  })
})
