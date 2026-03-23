import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'
import dts from 'vite-plugin-dts'

export default defineConfig(({ mode }) => {
  const isLib = mode === 'lib'

  return {
    plugins: [
      vue(),
      isLib && dts({
        insertTypesEntry: true,
        outDir: 'dist',
      }),
    ].filter(Boolean),
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src'),
      },
    },
    build: isLib
      ? {
          lib: {
            entry: resolve(__dirname, 'src/index.ts'),
            name: 'ProForm',
            fileName: 'pro-form',
          },
          rollupOptions: {
            external: ['vue', 'element-plus'],
            output: {
              globals: {
                vue: 'Vue',
                'element-plus': 'ElementPlus',
              },
            },
          },
          cssCodeSplit: false,
        }
      : {},
  }
})
