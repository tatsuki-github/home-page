# ADR-002: テスト戦略 — ランスポットマップ機能

## ステータス
Accepted（2026-12-26）

## コンテキスト
`/runspot` マップ機能は、① 記事本文からの多様な住所表記パース・正規化・座標検証（高ドメイン複雑度）、② D1 キャッシュ・TTL・Google Geocoding API の耐障害制御（外部 I/O 境界）、③ React UI のカテゴリ絞り込み・状態分岐・XSS 防御（プレゼンテーション層）の 3 層で構成される。既存の検証基盤は `tsx --test tests/*.test.ts`（Node Test Runner）および `astro check` / `astro build` である。

## モジュール分類

| モジュール | 分類 | テスト手法 |
|:---|:---|:---|
| `src/lib/runspot-map.ts` | ドメインモデル / アルゴリズム | TDD 単体テスト（`tests/runspot-map.test.ts`） |
| `src/lib/runspot-geocode.ts` | ドメインサービス / 外部境界 | DI モック（D1 / fetch）による TDD 単体テスト（`tests/runspot-geocode.test.ts`） |
| `src/components/runspot/RunspotMapSection.tsx` | コントローラ / UI | 実装後振る舞いテスト（`renderToStaticMarkup` + InfoWindow DOM モック: `tests/runspot-map-ui.test.ts`） |
| `src/lib/google-maps-loader.ts` / `src/pages/runspot.astro` | ブラウザ/フレームワーク統合境界 | `astro check` / `astro build` / `wrangler deploy --dry-run` + Runtime Smoke |

## 決定
- リポジトリ既存の規約（`tests/*.test.ts`）に合わせ、ドメイン層とジオコード層は Red ファーストの TDD で単体テストを整備し、UI 層は `react-dom/server`（`renderToStaticMarkup`）と軽量 DOM モックで観察可能な振る舞い（カテゴリ絞り込み、空状態、フォールバック、XSS/不正 URL 防御、環境変数名非露出）を検証する。
- 既存の回帰テスト 25 件（認証境界・固定レイアウト・公園市町村フィルタ・ビルドスモーク）をすべて Green のまま維持する。

## 影響
- CI / ローカル検証コマンド:
  - `npm run check && npm run build && npm test`
  - `npm run deploy:check`
