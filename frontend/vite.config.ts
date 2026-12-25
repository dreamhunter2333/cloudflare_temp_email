import { readFile } from 'node:fs/promises'
import { fileURLToPath, URL } from 'node:url'

import { defineConfig, transformWithEsbuild } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'
import AutoImport from 'unplugin-auto-import/vite'
import Components from 'unplugin-vue-components/vite'
import { NaiveUiResolver } from 'unplugin-vue-components/resolvers'
import wasm from 'vite-plugin-wasm'

// https://vitejs.dev/config/
export default defineConfig({
  build: {
    outDir: './dist',
    rollupOptions: {
      output: {
        onlyExplicitManualChunks: true,
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (id.includes('/echarts/') || id.includes('/zrender/')) return 'vendor-echarts'
          if (id.includes('/@wangeditor/')) return 'vendor-editor'
        },
      },
    },
  },
  plugins: [
    vue(),
    tailwindcss(),
    wasm(),
    {
      name: 'inline-asset-retry',
      async transformIndexHtml() {
        const file = fileURLToPath(new URL('./src/asset-retry.ts', import.meta.url))
        const { code } = await transformWithEsbuild(await readFile(file, 'utf8'), file, {
          format: 'iife', minify: true, sourcemap: false,
        })
        return [{ tag: 'script', children: code, injectTo: 'head-prepend' }]
      },
    },
    {
      name: 'web-push',
      apply: 'build',
      buildStart() {
        this.emitFile({ type: 'chunk', id: './src/web-push.ts', fileName: 'web-push.js' })
      }
    },
    AutoImport({
      dts: false,
      imports: [
        'vue',
        {
          'naive-ui': [
            'useMessage',
            'useNotification',
            'NButton',
            'NPopconfirm',
            'NIcon',
          ]
        }
      ]
    }),
    Components({
      dts: false,
      resolvers: [NaiveUiResolver()]
    }),
    VitePWA({
      registerType: null as unknown as undefined,
      devOptions: {
        enabled: false
      },
      workbox: {
        importScripts: ['/web-push.js'],
        disableDevLogs: true,
        globPatterns: [],
        runtimeCaching: [],
        navigateFallback: null,
        cleanupOutdatedCaches: true,
      },
      manifest: {
        name: 'Temp Email',
        short_name: 'Temp Email',
        description: 'Temp Email - Temporary Email',
        theme_color: '#ffffff',
        icons: [
          {
            src: '/logo.png',
            sizes: '192x192',
            type: 'image/png'
          }
        ]
      }
    })
  ],
  resolve: {
    alias: [
      {
        find: '@',
        replacement: fileURLToPath(new URL('./src', import.meta.url))
      }
    ]
  },
  define: {
    'import.meta.env.PACKAGE_VERSION': JSON.stringify(process.env.npm_package_version),
  }
})
