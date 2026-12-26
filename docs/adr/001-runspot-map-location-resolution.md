# ADR-001: ランスポットマップの座標解決・キャッシュ方式と地図ローダー設計

## ステータス
Accepted（2026-12-26）

## コンテキスト
ランスポット紹介トップページ（`/runspot`）に Google マップを表示し、公開済みの「公園・練習場所」「陸上競技場」記事（情報のみの記事を含む）にカテゴリ色分けピンを立てて、ポップアップ経由で各記事へ遷移できるようにする必要がある。
運用上、各記事には本文中の「スポット情報」表（住所行）に場所情報を入力していく予定だが、広い公園や番地のみでピン位置がズレる施設もある。また、Cloudflare Workers + D1 上で低遅延かつ Google Maps Platform の利用規約（緯度経度キャッシュ最大 30 日）と無料枠を守りつつ運用する必要がある。

## 決定
1. **ハイブリッド座標解決**:
   - 記事の任意カスタムフィールド `latitude` / `longitude` が有効値であれば最優先で採用する。
   - 未設定の場合は本文の「スポット情報」表の住所行（フォールバックで他テーブル・Markdown 表・テキスト行の住所/所在地/郵便番号）から住所を抽出し、正規化（全角英数変換・カタカナ長音保護・都道府県省略時の「福岡県」補完）したうえでサーバー側から Google Geocoding API で座標解決する。
2. **D1 キャッシュ（TTL 25 日）**:
   - 既存の Cloudflare D1 バインディング（`DB`）に `runspot_geocode_cache` テーブルを Isolate 単位初回のみ自動作成し、成功結果を **25 日間**（Google 規約の 30 日上限に対して安全マージン確保）、`ZERO_RESULTS` を 24 時間ネガティブキャッシュする。
   - 期限切れ行を検知した際にインデックス付き `DELETE` で削除し、`db.batch()` で一括保存、致命的 API エラー（`REQUEST_DENIED` / `OVER_DAILY_LIMIT` 等）時はバッチを即時中断する。
3. **API キー分離とゼロ依存動的ローダー**:
   - ブラウザ表示用（`GOOGLE_MAPS_API_KEY`：HTTP リファラー制限 + Maps JS API のみ）とサーバー用（`GOOGLE_MAPS_GEOCODING_API_KEY`：Geocoding API のみ）を明確に分離し、サーバー側でブラウザキーへの無断フォールバックは行わない。
   - Google Maps JavaScript API は新規 npm 依存を追加せず、`importLibrary('maps' / 'core' / 'marker')` による軽量ローダー（`src/lib/google-maps-loader.ts`）で読み込み、`GOOGLE_MAPS_MAP_ID` 設定時は `AdvancedMarkerElement`、未設定時は SVG クラシック `Marker`（`core.Point` アンカー）へ自動フォールバックする。

## 理由
- 既存 D1 バインディングを流用することで、Cloudflare 上に新規 KV namespace 等の追加インフラ作成なしでローカル・プレビュー・本番すべて同一構成で稼働する。
- ハイブリッド方式により、通常運用は「スポット情報」表に住所を入れるだけで自動化しつつ、位置精度を上げたい施設だけ記事の `latitude`/`longitude` でピンポイント補正できる。
- `src/lib/runspot-map.ts` をサーバー専用モジュール（`emdash` / `astro:content`）から完全分離した純粋 TypeScript モジュールとすることで、クライアントバンドル肥大化や Astro ビルドエラーを構造的に防げる。

## 影響
- 初回アクセス時のみ未キャッシュ住所のジオコーディングが発生するため、1 リクエストあたり最大 15 件・並列 4・タイムアウト 4 秒の上限を設け、SSR タイムアウトを防止する。
- 記事側で緯度・経度編集を行う既存 DB では、`emdash schema add-field` による任意フィールド追加が必要（未追加でも住所抽出フローはそのまま動作する）。

## 不採用案
- **クライアント側で毎回 Geocoding API 実行**: 閲覧ごとに API コール・課金が増大し、初期描画遅延やキー制限の複雑化を招くため不採用。
- **永続 DB 保存（TTL なし）**: Google Geocoding API 由来の座標を 30 日超保持することは Google Maps Platform 利用規約に抵触するため不採用。
- **外部 React ラッパーライブラリ追加（`@vis.gl/react-google-maps` 等）**: 単一マップ＋色分けピン＋XSS 安全な DOM InfoWindow の要件に対して依存増大・React 19 追従リスクが高いため不採用。
