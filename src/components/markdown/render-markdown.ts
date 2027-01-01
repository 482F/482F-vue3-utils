import MarkdownIt, { type Token } from 'markdown-it'
import { h, type VNode, type VNodeArrayChildren } from 'vue'

/*
 * Markdown の文字列を、Vue の VNode の並びにする。
 * HTML の文字列を作って innerHTML に入れる形にしないのは、描き方の間違いがあっても、要素と属性を `elementAttributes` の表に無いものにできないようにするため
 * (本文の中の `<script>` や `onerror` は、どの経路でも要素や属性にならない)。要素はすべて `element` で作り、`element` の型が表の外の要素名と属性を拒む。
 *
 * - 書き方: CommonMark と、GFM の表・打ち消し線。1 つの改行も改行として描く (`breaks`)。本文の中の HTML は文字のまま出す (`html: false`)
 * - 自動のリンク: `http://`・`https://`・`mailto:` で始まる語と、`<...>` で囲んだ URL だけ (`setup.sh` や `www.` で始まる語、ただのメールアドレスをリンクにしない)。
 *   リンクの文字は書いたまま出す (punycode を Unicode の文字に直さない。似た文字で別のサイトに見せないため)
 * - リンク: `http:`・`https:`・`mailto:` だけをリンクにし、新しいタブで開く。ほかの形 (相対の URL・`javascript:` など) は文字だけを出す。
 *   title (指で押す画面では出ない) の 1 行目に、リンクの先の URL (解釈した URL。host は punycode) を必ず入れる
 * - 画像: 読み込まない (見るだけで外に要求が出ないように)。画像の URL へのリンクとして、代わりの文字を出す
 */

const markdown = new MarkdownIt({
  html: false,
  linkify: true,
  breaks: true,
  typographer: false,
})
markdown.linkify.set({ fuzzyLink: false, fuzzyEmail: false })
// 既定では自動のリンクの文字の punycode や %XX を Unicode の文字に直す。書いたままの文字を出す
markdown.normalizeLinkText = (text) => text

/** リンクにする URL の形 */
const linkProtocols = ['http:', 'https:', 'mailto:']

/** 作る要素と、要素ごとに付けてよい属性 (Vue の props の名前) */
export const elementAttributes = {
  p: [],
  h1: [],
  h2: [],
  h3: [],
  h4: [],
  h5: [],
  h6: [],
  blockquote: [],
  ul: [],
  ol: ['start'],
  li: [],
  em: [],
  strong: [],
  s: [],
  code: [],
  pre: [],
  hr: [],
  br: [],
  table: [],
  thead: [],
  tbody: [],
  tr: [],
  th: ['style'],
  td: ['style'],
  a: ['href', 'title', 'target', 'rel', 'class', 'onClick'],
} as const satisfies Record<string, readonly string[]>

type ElementName = keyof typeof elementAttributes
/** 属性の表が空の要素は、どの属性も受け取らない (`{}` の型は余分なキーを拒まないため、`Record<string, never>` にする) */
type ElementProps<T extends ElementName> =
  (typeof elementAttributes)[T] extends readonly []
    ? Record<string, never>
    : Partial<Record<(typeof elementAttributes)[T][number], unknown>>

/** 要素を作る唯一の口。表に無い要素名と属性は型で拒む (export はその型のテストのため) */
export function element<T extends ElementName>(
  tag: T,
  props: ElementProps<T>,
  children?: VNodeArrayChildren | string
): VNode {
  return h(tag, props, children)
}

function isPlainBlockTag(tag: string): tag is PlainElementName {
  return plainBlockTags.has(tag)
}

function isElementName(tag: string): tag is ElementName {
  return Object.prototype.hasOwnProperty.call(elementAttributes, tag)
}

/** 属性の表が空の要素 */
type PlainElementName = {
  [K in ElementName]: (typeof elementAttributes)[K] extends readonly []
    ? K
    : never
}[ElementName]

/** token の開閉で描く要素のうち、属性を持たないもの (属性を持つ ol・th・td・a は別に扱う) */
const plainBlockTags: ReadonlySet<string> = new Set<PlainElementName>([
  'p',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'blockquote',
  'ul',
  'li',
  'em',
  'strong',
  's',
  'table',
  'thead',
  'tbody',
  'tr',
])

/** 表の列のそろえ (markdown-it は `style="text-align:..."` で渡す) */
const textAligns = new Set(['left', 'center', 'right'])

export type RenderMarkdownOptions = {
  /**
   * 渡すと、リンクを押したときに、ブラウザの既定の動き (新しいタブで開く) の代わりにこれを呼ぶ。
   * 新しいタブで開けない環境 (アプリの中の webview など) で、開き方を使う側が決めるため
   */
  openLink?: (url: string) => void
}

/** リンクにしてよい URL なら、その URL を返す */
export function safeLinkUrl(url: string | null): string | null {
  if (url === null) {
    return null
  }
  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    // 相対の URL は、どこを基準にするかが画面によって違うので、リンクにしない
    return null
  }
  // 書いたままの文字ではなく、解釈した URL を使う (`https:evil.example` のような形を、ブラウザはページからの相対として開くため。
  // 解釈した URL では host が punycode になる)
  // 利用者名とパスワードの付いた URL (`https://bank.example%2Flogin@evil.example/`) は、先の host を別のサイトに見せられるのでリンクにしない
  if (parsed.username !== '' || parsed.password !== '') {
    return null
  }
  return linkProtocols.includes(parsed.protocol) ? parsed.href : null
}

/** token の属性 (markdown-it は数も返しうる) */
function attr(token: Token, name: string): string | null {
  const value = token.attrGet(name)
  return value === null ? null : String(value)
}

/** token が子として持つ文字 (画像の代わりの文字などに使う) */
function plainText(tokens: readonly Token[]): string {
  return tokens
    .map((token) =>
      token.children
        ? plainText(token.children)
        : token.type === 'softbreak' || token.type === 'hardbreak'
          ? ' '
          : token.content
    )
    .join('')
}

type Frame = {
  token: Token
  children: VNodeArrayChildren
}

/** 開いている要素の積み上げ。閉じる token で要素にして、親の子に足す */
class Builder {
  readonly root: VNodeArrayChildren = []
  private readonly frames: Frame[] = []
  /** 開いているリンクの数 (リンクの中にリンクを作らない) */
  private linkDepth = 0

  private readonly options: RenderMarkdownOptions

  constructor(options: RenderMarkdownOptions) {
    this.options = options
  }

  private get current(): VNodeArrayChildren {
    return this.frames[this.frames.length - 1]?.children ?? this.root
  }

  add(tokens: readonly Token[]) {
    for (const token of tokens) {
      if (token.nesting === 1) {
        this.frames.push({ token, children: [] })
        if (token.type === 'link_open') {
          this.linkDepth++
        }
      } else if (token.nesting === -1) {
        const frame = this.frames.pop()
        if (frame === undefined) {
          continue
        }
        if (frame.token.type === 'link_open') {
          this.linkDepth--
        }
        this.current.push(...this.close(frame))
      } else {
        this.current.push(...this.leaf(token))
      }
    }
  }

  private link(
    href: string,
    title: string | null,
    children: VNodeArrayChildren,
    className?: string
  ): VNode {
    const { openLink } = this.options
    return element(
      'a',
      {
        href,
        title: title === null || title === '' ? href : `${href}\n${title}`,
        target: '_blank',
        rel: 'noopener noreferrer',
        ...(className === undefined ? {} : { class: className }),
        ...(openLink === undefined
          ? {}
          : {
              onClick: (event: MouseEvent) => {
                event.preventDefault()
                openLink(href)
              },
            }),
      },
      children
    )
  }

  /** 閉じた要素を VNode にする。描かない要素は中身だけを返す */
  private close({ token, children }: Frame): VNodeArrayChildren {
    if (token.type === 'link_open') {
      // リンクの中のリンクは、外のリンクだけを残す (linkDepth は閉じたリンクの分を引いた後の値)
      const href =
        this.linkDepth === 0 ? safeLinkUrl(attr(token, 'href')) : null
      return href === null
        ? children
        : [this.link(href, attr(token, 'title'), children)]
    }
    if (token.hidden || !isElementName(token.tag)) {
      return children
    }
    const tag = token.tag
    if (tag === 'ol') {
      const start = Number(attr(token, 'start') ?? '1')
      return [
        element(
          'ol',
          Number.isSafeInteger(start) && start !== 1 ? { start } : {},
          children
        ),
      ]
    }
    if (tag === 'th' || tag === 'td') {
      const align = /^text-align:(\w+)$/.exec(attr(token, 'style') ?? '')?.[1]
      return [
        element(
          tag,
          align !== undefined && textAligns.has(align)
            ? { style: { textAlign: align } }
            : {},
          children
        ),
      ]
    }
    return isPlainBlockTag(tag) ? [element(tag, {}, children)] : children
  }

  private leaf(token: Token): VNodeArrayChildren {
    switch (token.type) {
      case 'inline': {
        const inner = new Builder(this.options)
        inner.linkDepth = this.linkDepth
        inner.add(token.children ?? [])
        return inner.root
      }
      case 'text':
      case 'text_special':
      case 'html_inline':
        return [token.content]
      case 'html_block':
        return [element('p', {}, token.content)]
      case 'softbreak':
      case 'hardbreak':
        return [element('br', {})]
      case 'code_inline':
        return [element('code', {}, token.content)]
      case 'fence':
      case 'code_block':
        return [element('pre', {}, [element('code', {}, token.content)])]
      case 'hr':
        return [element('hr', {})]
      case 'image': {
        const alt = plainText(token.children ?? [])
        const src =
          this.linkDepth === 0 ? safeLinkUrl(attr(token, 'src')) : null
        const label = `画像: ${alt === '' ? (attr(token, 'src') ?? '') : alt}`
        return src === null
          ? [label]
          : [
              this.link(
                src,
                attr(token, 'title'),
                [label],
                'ui-markdown__image'
              ),
            ]
      }
      default: {
        // 知らない種類の token は、持っている文字だけを出す
        const text = token.children ? plainText(token.children) : token.content
        return text === '' ? [] : [text]
      }
    }
  }
}

/** Markdown の文字列を VNode の並びにする */
export function renderMarkdown(
  source: string,
  options: RenderMarkdownOptions = {}
): VNodeArrayChildren {
  const builder = new Builder(options)
  builder.add(markdown.parse(source, {}))
  return builder.root
}
