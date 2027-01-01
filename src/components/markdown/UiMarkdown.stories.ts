import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { h } from 'vue'
import UiMarkdown from './UiMarkdown.vue'

const meta = {
  title: 'components/UiMarkdown',
  component: UiMarkdown,
  args: { source: '**太字** と *斜体* と `コード`\n二行目' },
  decorators: [
    (story) => ({
      setup: () => () => h('div', { style: { width: '24em' } }, [h(story())]),
    }),
  ],
} satisfies Meta<typeof UiMarkdown>
export default meta

type Story = StoryObj<typeof meta>

export const Inline: Story = {}
export const Blocks: Story = {
  args: {
    source: [
      '# 見出し 1',
      '## 見出し 2',
      '### 見出し 3',
      '',
      '> 引用の文',
      '',
      '- 箇条書き',
      '- [リンク](https://example.com/) と ~~打ち消し~~',
      '',
      '3. 番号',
      '4. 続き',
      '',
      '```',
      'const a = 1',
      '```',
      '',
      '---',
      '',
      '| 左 | 中 | 右 |',
      '|:-|:-:|-:|',
      '| 1 | 2 | 3 |',
    ].join('\n'),
  },
}
export const UnsafeInput: Story = {
  args: {
    source:
      '<script>alert(1)</script> [押さない](javascript:alert(1)) ![絵](https://example.com/cat.png)',
  },
}
export const LongWords: Story = {
  args: {
    source:
      'https://example.com/とても/長い/URL/がどこで/折り返されるか/を見るための/もの\n\n`とても長いコードの中の語がどこで折り返されるかを見るための語`',
  },
}
