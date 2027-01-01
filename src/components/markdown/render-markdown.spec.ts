import { describe, expect, test } from 'vitest'
import { h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import {
  element,
  elementAttributes,
  renderMarkdown,
  type RenderMarkdownOptions,
} from './render-markdown.ts'
import { isVNode, type VNode, type VNodeArrayChildren } from 'vue'

/** 描いた HTML (Vue の SSR が付けるコメントを除く) */
async function html(source: string): Promise<string> {
  const text = await renderToString(h('div', renderMarkdown(source)))
  return text.replace(/<!--[\s\S]*?-->/g, '').replace(/^<div>|<\/div>$/g, '')
}

describe('書き方', () => {
  test('強調・見出し・引用・コード', async () => {
    expect(await html('# 見出し\n\n**太字** と *斜体* と `code`')).toBe(
      '<h1>見出し</h1><p><strong>太字</strong> と <em>斜体</em> と <code>code</code></p>'
    )
    expect(await html('> 引用\n\n```ts\nconst a = 1 < 2\n```')).toBe(
      '<blockquote><p>引用</p></blockquote><pre><code>const a = 1 &lt; 2\n</code></pre>'
    )
  })

  test('1 つの改行も改行にする', async () => {
    expect(await html('一行目\n二行目')).toBe('<p>一行目<br>二行目</p>')
  })

  test('箇条書き (詰めた並びは p で包まない)・番号の始まり', async () => {
    expect(await html('- a\n- b')).toBe('<ul><li>a</li><li>b</li></ul>')
    expect(await html('3. a\n4. b')).toBe(
      '<ol start="3"><li>a</li><li>b</li></ol>'
    )
    expect(await html('1. a')).toBe('<ol><li>a</li></ol>')
  })

  test('表の列のそろえと打ち消し線', async () => {
    expect(await html('| a | b |\n|:-|-:|\n| ~~1~~ | 2 |')).toBe(
      '<table><thead><tr><th style="text-align:left;">a</th><th style="text-align:right;">b</th></tr></thead>' +
        '<tbody><tr><td style="text-align:left;"><s>1</s></td><td style="text-align:right;">2</td></tr></tbody></table>'
    )
  })

  test('区切りの線', async () => {
    expect(await html('a\n\n---\n\nb')).toBe('<p>a</p><hr><p>b</p>')
  })
})

describe('HTML とスクリプト', () => {
  test('本文の中の HTML は文字のまま出す', async () => {
    expect(await html('<script>alert(1)</script>')).toBe(
      '<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>'
    )
    expect(await html('a <img src=x onerror="alert(1)"> b')).toBe(
      '<p>a &lt;img src=x onerror=&quot;alert(1)&quot;&gt; b</p>'
    )
  })

  test('文字の参照は文字にする (要素にはならない)', async () => {
    expect(await html('&lt;b&gt; &amp;')).toBe('<p>&lt;b&gt; &amp;</p>')
  })
})

describe('リンク', () => {
  test('http・https・mailto は新しいタブで開くリンク', async () => {
    expect(await html('[名前](https://example.com/a?b=1 "題")')).toBe(
      '<p><a href="https://example.com/a?b=1" title="https://example.com/a?b=1\n題" target="_blank" rel="noopener noreferrer">名前</a></p>'
    )
    expect(await html('[m](mailto:a@example.com)')).toBe(
      '<p><a href="mailto:a@example.com" title="mailto:a@example.com" target="_blank" rel="noopener noreferrer">m</a></p>'
    )
  })

  test('http で始まる URL だけを自動でリンクにする', async () => {
    expect(
      await html('見て http://example.com/x と setup.sh と a@example.com')
    ).toBe(
      '<p>見て <a href="http://example.com/x" title="http://example.com/x" target="_blank" rel="noopener noreferrer">http://example.com/x</a> と setup.sh と a@example.com</p>'
    )
  })

  test('ほかの形は文字だけを出す', async () => {
    expect(await html('[a](javascript:alert(1))')).toBe(
      '<p>[a](javascript:alert(1))</p>'
    )
    expect(await html('[a](JaVaScRiPt:alert(1))')).toBe(
      '<p>[a](JaVaScRiPt:alert(1))</p>'
    )
    expect(
      await html(
        '[a](/relative) [b](#x) [c](ftp://example.com) [d](data:text/html,x)'
      )
    ).toBe('<p>a b c [d](data:text/html,x)</p>')
  })

  test('リンクの中の画像は、外のリンクだけを残す', async () => {
    expect(
      await html('[![絵](https://example.com/i.png)](https://example.com/)')
    ).toBe(
      '<p><a href="https://example.com/" title="https://example.com/" target="_blank" rel="noopener noreferrer">画像: 絵</a></p>'
    )
  })
})

describe('画像', () => {
  test('読み込まず、画像の URL へのリンクにする', async () => {
    expect(await html('![猫 *の* 絵](https://example.com/cat.png)')).toBe(
      '<p><a href="https://example.com/cat.png" title="https://example.com/cat.png" target="_blank" rel="noopener noreferrer" class="ui-markdown__image">画像: 猫 の 絵</a></p>'
    )
  })

  test('代わりの文字が無ければ URL を出す', async () => {
    expect(await html('![](https://example.com/cat.png)')).toBe(
      '<p><a href="https://example.com/cat.png" title="https://example.com/cat.png" target="_blank" rel="noopener noreferrer" class="ui-markdown__image">画像: https://example.com/cat.png</a></p>'
    )
  })

  test('リンクにできない URL は文字だけ', async () => {
    expect(await html('![x](/cat.png) ![y](data:image/png;base64,AAAA)')).toBe(
      '<p>画像: x 画像: y</p>'
    )
  })
})

describe('自動のリンク', () => {
  test('mailto: と <...> で囲んだ URL もリンクにする', async () => {
    expect(await html('mailto:a@example.com と <https://example.com/>')).toBe(
      '<p><a href="mailto:a@example.com" title="mailto:a@example.com" target="_blank" rel="noopener noreferrer">mailto:a@example.com</a>' +
        ' と <a href="https://example.com/" title="https://example.com/" target="_blank" rel="noopener noreferrer">https://example.com/</a></p>'
    )
  })

  test('www. で始まる語はリンクにしない', async () => {
    expect(await html('www.example.com')).toBe('<p>www.example.com</p>')
  })

  test('リンクの文字は書いたまま出す (punycode や %XX を直さない)', async () => {
    expect(
      await html('https://xn--80ak6aa92e.com と https://example.com/%E3%81%82')
    ).toBe(
      '<p><a href="https://xn--80ak6aa92e.com/" title="https://xn--80ak6aa92e.com/" target="_blank" rel="noopener noreferrer">https://xn--80ak6aa92e.com</a>' +
        ' と <a href="https://example.com/%E3%81%82" title="https://example.com/%E3%81%82" target="_blank" rel="noopener noreferrer">https://example.com/%E3%81%82</a></p>'
    )
  })

  test('Unicode で書いた host は、文字は書いたまま、href と title は punycode にする', async () => {
    expect(await html('https://аррӏе.com')).toBe(
      '<p><a href="https://xn--80ak6aa92e.com/" title="https://xn--80ak6aa92e.com/" target="_blank" rel="noopener noreferrer">https://аррӏе.com</a></p>'
    )
  })

  test('書いた title より前に、先の URL を出す', async () => {
    expect(
      await html('[x](https://evil.example/ "https://bank.example/")')
    ).toBe(
      '<p><a href="https://evil.example/" title="https://evil.example/\nhttps://bank.example/" target="_blank" rel="noopener noreferrer">x</a></p>'
    )
  })

  test('利用者名やパスワードの付いた URL はリンクにしない', async () => {
    expect(
      await html(
        '[銀行](https://bank.example%2Flogin@evil.example/) [x](https://user:pass@example.com/)'
      )
    ).toBe('<p>銀行 x</p>')
  })

  test('scheme の後に // の無い URL は、解釈した URL を href にする', async () => {
    expect(await html('[x](https:evil.example)')).toBe(
      '<p><a href="https://evil.example/" title="https://evil.example/" target="_blank" rel="noopener noreferrer">x</a></p>'
    )
  })

  test('文字と違う先のリンクは、title に先の URL が出る', async () => {
    expect(await html('[https://bank.example/](https://evil.example/)')).toBe(
      '<p><a href="https://evil.example/" title="https://evil.example/" target="_blank" rel="noopener noreferrer">https://bank.example/</a></p>'
    )
  })
})

describe('開き方', () => {
  test('openLink を渡すと、押したときに既定の動きを止めてそれを呼ぶ', () => {
    const opened: string[] = []
    const [paragraph] = renderMarkdown('[a](https://example.com/)', {
      openLink: (url) => opened.push(url),
    }) as VNode[]
    const link = (paragraph!.children as VNode[])[0]!
    let prevented = false
    ;(link.props!.onClick as (event: unknown) => void)({
      preventDefault: () => {
        prevented = true
      },
    })
    expect(prevented).toBe(true)
    expect(opened).toEqual(['https://example.com/'])
  })
})

/** 描いた木のどの要素も表にあり、どの属性もその要素の表にあること */
function assertAllowed(children: VNodeArrayChildren | string | null) {
  if (children === null || typeof children === 'string') {
    return
  }
  for (const child of children) {
    if (Array.isArray(child)) {
      assertAllowed(child)
    } else if (isVNode(child)) {
      expect(typeof child.type).toBe('string')
      const allowed: readonly string[] | undefined =
        elementAttributes[child.type as keyof typeof elementAttributes]
      expect(allowed, `要素 ${String(child.type)}`).toBeDefined()
      for (const key of Object.keys(child.props ?? {})) {
        expect(allowed, `要素 ${String(child.type)} の属性 ${key}`).toContain(
          key
        )
      }
      assertAllowed(child.children as VNodeArrayChildren | string | null)
    } else {
      expect(['string', 'number'].includes(typeof child) || child == null).toBe(
        true
      )
    }
  }
}

describe('要素と属性の表', () => {
  const pieces = [
    '# 見出し',
    'Setext\n===',
    'Setext\n---',
    '> 引用 **太字**',
    '- a\n- b\n\n  続き',
    '3. 番号',
    '- [ ] チェック',
    '```js\ncode\n```',
    '    字下げのコード',
    '`inline`',
    '***',
    '| a | b |\n|:-:|--|\n| 1 | 2 |',
    '~~消し~~',
    '[a](https://example.com/ "t")',
    '[b](javascript:alert(1))',
    '[c]: https://example.com/\n\n[c] と [d][c]',
    '![画像](https://example.com/i.png)',
    '[![絵](https://example.com/i.png)](https://example.com/)',
    '<div onclick="x">html</div>',
    '<span style="color:red">inline</span>',
    '<!-- comment -->',
    '&copy; &#x3C;script&#x3E;',
    'a\\\nb',
    'https://example.com/ mailto:a@example.com <https://example.com/>',
    '*強調* _強調_ **太字** __太字__',
    '1) 括弧の番号\n2) 続き',
    '* [x] 済み',
    '\\* エスケープ',
    '<javascript:alert(1)>',
    '[e](<https://example.com/a b>)',
  ]

  test('いろいろな書き方を組み合わせても、表の外の要素と属性を作らない', () => {
    // 決まった並べ方で組み合わせる (毎回同じ入力にする)
    let seed = 1
    const next = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648
      return seed
    }
    const options: RenderMarkdownOptions[] = [{}, { openLink: () => {} }]
    for (let round = 0; round < 300; round++) {
      const count = 1 + (next() % 5)
      const source = Array.from(
        { length: count },
        () => pieces[next() % pieces.length]!
      ).join(next() % 2 === 0 ? '\n\n' : '\n')
      for (const option of options) {
        assertAllowed(renderMarkdown(source, option))
      }
    }
  })
})

describe('element の型', () => {
  test('表の外の要素名と属性を拒む', () => {
    expect(() => {
      element('a', { href: 'https://example.com/' })
      element('ol', { start: 3 })
      // @ts-expect-error -- 表に無い要素
      element('img', {})
      // @ts-expect-error -- 属性の表が空の要素に属性
      element('p', { onclick: 'x' })
      // @ts-expect-error -- a の表に無い属性
      element('a', { onerror: 'x' })
      // @ts-expect-error -- ol の表に無い属性
      element('ol', { href: 'x' })
    }).not.toThrow()
  })
})
