# KAERO デザインの使い方（DESIGN.md）

> 値の正本は `design/tokens.css`。ルールは `rulebook/11_デザインの標準.md`。
> マスターシステム（`hub/`）はこの値をそのまま使っています（`hub/app/tokens.css` は同じ内容のコピー。テストで一致を確かめています）。

## 1. 色の使い分け

| 使う場所 | 変数 | 色 |
|---|---|---|
| ヘッダー、いちばん大事なボタン（保存・登録） | `--kaero-primary` | 濃紺 #162a4b |
| 主ボタンにマウスを乗せたとき | `--kaero-primary-hover` | #0f1f39 |
| 選択中の行・タブ、薄い強調 | `--kaero-primary-soft` | #e6ebf3 |
| リンク、賃貸系の目印 | `--kaero-secondary`／`--kaero-link` | 青 #1d5fa8 |
| 「新着」「おすすめ」など、ごく一部の強調 | `--kaero-accent` | 黄 #fcd975 |
| 画面の背景 | `--kaero-bg` | #f5f6f8 |
| カード・表・入力欄の面 | `--kaero-surface` | #ffffff |
| 本文／補足 | `--kaero-text`／`--kaero-text-sub` | #1f2933／#5b636e |
| 線 | `--kaero-border` | #d8dce2 |

### 状態の色（必ず「文字」と「背景」を組で使い、言葉も出す）

| 状態 | 例 | 文字 | 背景 |
|---|---|---|---|
| 要対応 | 未入金、期限切れ、エラー、削除 | `--kaero-danger` | `--kaero-danger-bg` |
| 注意 | 1か月以内、過入金 | `--kaero-warning` | `--kaero-warning-bg` |
| 確認待ち | 【要確認】、一部入金、下書き | `--kaero-pending` | `--kaero-pending-bg` |
| 完了 | 消込済み、契約済み、確認済み | `--kaero-success` | `--kaero-success-bg` |
| 対象外 | 請求なし、無効 | `--kaero-neutral` | `--kaero-neutral-bg` |

## 2. 部品の形

- **ボタン**：主（濃紺の地＋白文字）は1画面に1〜2個。ほかは白地＋線（副ボタン）。削除は赤文字の副ボタンにし、押したら確認を出す。
- **入力欄**：ラベルは上、必須は「必須」の文字を付ける（色だけにしない）。高さ40px以上（スマホで押しやすく）。
- **表**：見出し行は `--kaero-surface-sub`。金額・日付・件数は右寄せ＋`tabular-nums`。スマホでは横スクロールにするか、カード表示に切り替える。
- **バッジ（状態）**：角丸、文字14px、状態の色の組。
- **ヘッダー**：高さ56px、濃紺の地、左に「KAERO」＋システム名、右にログイン中の人。

## 3. 文字

- フォント：`--kaero-font`（Hiragino Sans → Noto Sans JP → Meiryo）
- 本文16px、補足14px、見出し18〜22px。行の高さ1.7。
- 数字は `font-variant-numeric: tabular-nums;` で桁をそろえる。
- 金額は「34,800,000円」、日付は「2026/12/01」（ルールブック6-2）。

## 4. やらないこと

- Tailwind の既定の青（#3b82f6 など）や紫のグラデーションをそのまま使わない（どこにでもある見た目になり、KAEROらしさが出ない）。
- 状態を色だけで伝えない。
- アクセントの黄をボタンの地色や広い面に使わない。
- 1画面に主ボタンをたくさん並べない。

## 5. 各システムへの取り込み方（担当者の判断で）

1. `design/tokens.css` を自分のリポジトリにコピーする（例 `app/kaero-tokens.css`）。
2. `globals.css` の先頭で読み込み、自分の変数をKAEROの変数に置き換える。
   ```css
   @import "./kaero-tokens.css";
   :root { --color-primary: var(--kaero-primary); }
   ```
3. Tailwind v4 を使っている場合は `@theme` で同じ値を渡す。
   ```css
   @theme { --color-brand-700: var(--kaero-primary); }
   ```
- 機能は変えず、見た目の変数だけを差し替える。

## 6. 今の各システムの色（2026-12-21 時点。参考）

| システム | 今の主色 | 合わせるときの対応 |
|---|---|---|
| osada-kokyaku | #1b2f5e | `--color-primary` → `--kaero-primary` |
| osada_baikeisakusei | #1f3a5f | ヘッダー色 → `--kaero-primary` |
| osada-shuueki | slate #0f172a | 見出し・ボタン → `--kaero-primary` |
| teshirogi-tsuikiyaku | #162a4b | すでに同じ |
| teshirogi-zumennsakusei | #1b2a4e | `--navy` → `--kaero-primary`（黄 #fcd975 はアクセントとして同じ） |
| miyagawa-nyukyosha | #1d5fa8 | 主色 → `--kaero-primary`、青は `--kaero-secondary` |
| hozumi-chinryo | #1f5fa8 | 同上 |
