import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// 確認画面 (Storybook) とテスト (vitest.config.ts) が読む、.vue を変換する設定
export default defineConfig({
  plugins: [vue()],
})
