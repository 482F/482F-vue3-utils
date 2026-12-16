import { defineConfig, mergeConfig } from 'vitest/config'
import { playwright } from '@vitest/browser-playwright'
import viteConfig from './vite.config.ts'

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      projects: [
        {
          extends: true,
          test: {
            name: 'unit',
            include: ['src/**/*.spec.ts'],
            exclude: ['src/**/*.browser.spec.ts'],
            environment: 'node',
          },
        },
        {
          extends: true,
          // play 関数が使う storybook/test を先に用意する (途中で見つけて読み直すと、走っているテストが壊れる)
          optimizeDeps: { include: ['storybook/test'] },
          test: {
            name: 'browser',
            include: ['src/**/*.browser.spec.ts'],
            setupFiles: ['./vitest.browser.setup.ts'],
            browser: {
              enabled: true,
              headless: true,
              // nix の Chromium には headless 用の別の実行ファイルが無いので、本体の Chromium を headless で起動する
              provider: playwright({ launchOptions: { channel: 'chromium' } }),
              instances: [{ browser: 'chromium' }],
              viewport: { width: 800, height: 600 },
              expect: {
                toMatchScreenshot: {
                  // VRT の基準の画像は vrt/ に置いてコミットする (__screenshots__/ は失敗したときの画面で、コミットしない)
                  resolveScreenshotPath: ({
                    arg,
                    browserName,
                    platform,
                    root,
                    ext,
                  }) => `${root}/vrt/${arg}-${browserName}-${platform}${ext}`,
                },
              },
            },
          },
        },
      ],
    },
  })
)
