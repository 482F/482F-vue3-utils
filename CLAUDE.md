# vueutil (@482f-utils/vue)

特定のプロジェクトに依存しない Vue のコンポーネントとコンポーザブルの集まり。
利用側 (nomie) からは `link:../../vueutil` で入れ、`@my/vue/components/button/UiButton.vue` や
`@my/vue/composables/async-computed/use-async-computed.ts` の形で import する
(`package.json` の exports は `./*.ts` → `./src/*.ts`、`./*.vue` → `./src/*.vue`。ビルドせず、利用側がソースを直接読む)。

## 構成

種類で 2 つに分け、その下を部品ごとのフォルダにする。atomic design のような粒度の階層は作らない (部品の数が少ないうちは、分け方の判断が増えるだけなので)。

- `src/components/<名前>/`: コンポーネント (例 `button/`)
- `src/composables/<名前>/`: コンポーザブル (例 `async-computed/`)

部品のフォルダには、本体と、その隣に次を置く。

- `<Component>.vue` / `use-<名前>.ts`: 部品
- `<Component>.stories.ts`: 確認画面 (Storybook) の story。VRT の対象にもなる。コンポーザブルは、それを使う小さなデモのコンポーネントを stories の中に書く
- `*.spec.ts`: Node で走る単体テスト (コンポーザブルなど)
- `*.browser.spec.ts`: ブラウザ (Chromium) で走るテスト (vitest の browser mode と `vitest-browser-vue`)

VRT は `src/vrt.browser.spec.ts` が、すべての `*.stories.ts` の story を描いて、`vrt/` の基準の画像と比べる (`toMatchScreenshot`)。
story を足すと、そのまま比べる対象になる。story は確認画面と同じ描き方 (`composeStory` の `run`) で描き、play も走らせる。
時間で変わる状態 (非同期の計算の結果など) を撮るときは、その状態になるまで待つ play を書く (撮る時点を決めるため)。`.storybook/preview.ts` の設定は確認画面と VRT の両方に効く。

## 開発環境と検証

- `nix develop` で node 24 / pnpm / osv-scanner と、テスト用の Chromium (nixpkgs の `playwright-driver.browsers-chromium`) が入る。`pnpm install` で依存を入れる
  - devDependencies の `playwright` はその版に固定する (`nix eval --inputs-from . --raw nixpkgs#playwright-driver.version`)。版が違うとブラウザが起動しない
  - Chromium が使うフォントは、devShell の `FONTCONFIG_FILE` で nixpkgs の IPA フォントだけにしてある (PC のフォントで VRT の画像が変わらないように)
- `pnpm run check`: type-check (vue-tsc) → test (Node) → lint。完了前に必ず通す
- `pnpm run test:browser`: ブラウザのテストと VRT。`check` には入っていない。`check:all` は両方
  - Claude Code のサンドボックスの中では Chromium が起動しない。`test:browser` と `check:all` はサンドボックスの外で走らせる
- `pnpm run scan:deps`: lockfile にある版を OSV-Scanner で調べる (パッケージの名前と版を api.osv.dev に送る)。依存を足したり上げたりしたあとに走らせる。`check` には入っていない
  - 悪意があると報告された版は `MAL-` で始まる ID で出る。脆弱性 (`GHSA-` など) も一緒に出て、どちらがあっても非 0 で終わる
- `pnpm run vrt:update`: VRT の基準の画像を作り直す。見た目を意図して変えたときだけ使い、変わった画像を見てからコミットする
  - 基準の画像は `vrt/<story の id>-<ブラウザ>-<OS>.png`。Linux 以外では別の名前の画像になるので、その OS で一度作る必要がある
  - 失敗したときの実際の画像と差分は `.vitest-attachments/` に出る (コミットしない)
- `pnpm run storybook`: 確認画面 (http://localhost:6006)。`pnpm run build-storybook`で静的なファイルを`storybook-static/` に出す
- Vite の設定 (`.vue` の変換) は `vite.config.ts` の 1 か所にあり、Storybook と vitest (`vitest.config.ts` が取り込む) の両方が読む

## 規約

- TypeScript (strict, noUncheckedIndexedAccess)。import は `.ts` 拡張子付き
- 型のテストも書く (不正な使い方は `// @ts-expect-error -- 理由`)
- eslint のディレクティブコメントには理由を書く (`eslint-comments/require-description`)
- コミットメッセージは `[feat]` `[fix]` `[test]` `[dev]` `[doc]` を接頭辞にする
- 部品は、使う側が書く属性 (class・name・aria-label・@keydown など) を、操作の中心の要素 (button・input・textarea) に付ける。
  外側を包む要素がある部品は `defineOptions({ inheritAttrs: false })` にして `v-bind="$attrs"` を中心の要素に置く。
  使う側のテストや画面は、その要素を属性で探せる
- - 汎用ライブラリとして扱う。コード・story・コミットに利用側 (nomie など) の名前や概念を持ち込まない。利用側のパッケージの import は lint が禁じる
- vue は peerDependencies。利用側では Vue が 1 つにまとまる必要がある (2 つ混ざると、利用側の ref の変化をこちらの watch が受け取れない)。
  2026-12-16 に nomie で、link で入れた状態の vitest (happy-dom) と vite build が、どちらも nomie の vue だけを使うことを確かめた
  (このリポジトリの vue とは版が違っていた)。混ざったら、利用側の Vite の設定に `resolve.dedupe: ['vue']` を足す

## 作業の流れ

設計と修正の方針は、作業ディレクトリの `../CLAUDE.md` の「修正と設計の方針」に従う。
