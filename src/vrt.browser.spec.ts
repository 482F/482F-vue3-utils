import { describe, expect, test } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { composeStory } from '@storybook/vue3-vite'
import type { Meta, StoryObj } from '@storybook/vue3-vite'

/**
 * VRT: src の *.stories.ts の story をすべて描いて、vrt/ の基準の画像と比べる。story を足せば、ここに書かなくても比べる対象になる。
 * 基準の画像を作り直すときは `pnpm run vrt:update`
 */
// import.meta.glob の型引数は確かめられない。*.stories.ts が CSF の形 (default が meta、名前付きの export が story) であることは、
// 各 stories の `satisfies Meta` と型検査、確認画面 (Storybook) が確かめる
type StoryModule = { default: Meta } & Record<string, StoryObj>
const modules = import.meta.glob<StoryModule>('./**/*.stories.ts', {
  eager: true,
})

for (const [path, { default: meta, ...stories }] of Object.entries(modules)) {
  describe(path, () => {
    for (const [name, story] of Object.entries(stories)) {
      const Story = composeStory(story, meta, undefined, name)
      test(name, async () => {
        const container = document.createElement('div')
        container.style.display = 'inline-block'
        container.style.padding = '8px'
        document.body.append(container)
        await render(Story, { container })
        await expect
          .element(page.elementLocator(container))
          .toMatchScreenshot(Story.id)
      })
    }
  })
}
