import type { Preview } from '@storybook/vue3-vite'

// 確認画面と VRT (src/vrt.browser.spec.ts) の両方に効く。ここを変えると VRT の画像が変わる
const preview: Preview = {
  parameters: {
    layout: 'centered',
  },
}
export default preview
