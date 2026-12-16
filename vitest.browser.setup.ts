import { setProjectAnnotations } from '@storybook/vue3-vite'
import preview from './.storybook/preview.ts'

// stories をテストで描くときに、確認画面と同じ preview の設定を当てる
setProjectAnnotations(preview)
