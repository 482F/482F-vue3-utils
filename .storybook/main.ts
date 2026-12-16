import type { StorybookConfig } from '@storybook/vue3-vite'

const config: StorybookConfig = {
  stories: ['../src/**/*.stories.ts'],
  framework: '@storybook/vue3-vite',
  core: {
    // 使用状況を Storybook に送らない。新しい版の通知も取りに行かない
    disableTelemetry: true,
    disableWhatsNewNotifications: true,
  },
}
export default config
