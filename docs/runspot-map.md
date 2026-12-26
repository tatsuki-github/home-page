# ランスポットマップ設定・運用ガイド（`/runspot`）

ランスポット紹介トップページ（`/runspot`）に表示される Google マップの仕組み、記事の書き方、および Google Maps API キーの取得・設定手順をまとめています。

---

## 1. ピン表示の仕組みと対象記事

- **表示対象**: EmDash で **公開済み（`published`）** かつ、カテゴリが **公園・練習場所（`training`）** または **陸上競技場（`stadium`）** に設定されている記事
  - 下書き（`draft`）や他カテゴリ（ブログ・大会情報）は自動除外されます。
  - サムネイル未設定・本文がスポット情報のみの簡易記事も、住所または座標があればピンが表示されます。
- **ピンの色分け・操作**:
  - **公園・練習場所**: オリーブグリーン（サイトメインカラー）
  - **陸上競技場**: オレンジ（サイトアクセントカラー）
  - ピンを押すと施設名・カテゴリ・住所・サムネイル（ある場合）・「記事を見る →」リンクを含むポップアップが開きます。
  - マップ上部のカテゴリボタン（すべて / 公園・練習場所 / 陸上競技場）で即座に絞り込みできます。

### 座標解決の優先順位（ハイブリッド方式）

| 優先順 | データソース | 用途・特徴 |
|:---:|:---|:---|
| **1** | 記事のカスタムフィールド `latitude` / `longitude` | 広い公園の入口・駐車場など、住所だけではピン位置がズレる場合に正確に上書きできます（Geocoding API 呼び出し不要）。 |
| **2** | 記事本文の「スポット情報」表の「住所」行 → サーバー側ジオコーディング | 緯度・経度が未入力の場合、記事本文から住所を自動抽出し、Google Geocoding API で座標を取得して D1 にキャッシュします。 |

### 本文からの住所抽出ルール

以下の優先順で自動抽出します（全角英数字の正規化、電話番号等の末尾除去、都道府県省略時の「福岡県」補完を自動実施）。

1. **「スポット情報」系見出し配下の表**: 1 列目が `住所` / `所在地` の行の 2 列目
2. **本文中のその他の表**: 1 列目が `住所` / `所在地` の行の 2 列目
3. **Markdown パイプテーブル**: `| 住所 | 福岡県... |` 形式の行
4. **テキスト行フォールバック**: `住所：...`、`所在地：...`、または郵便番号始まり行（`〒810-0051 ...` / 改行分割含む）

※ 値セルが `未定`・`調査中`・`-`・`―` などのプレースホルダの場合は住所未設定として扱います。

---

## 2. EmDash 記事への入力方法

### 基本運用（表の住所行を入れるだけ）

記事本文に「スポット情報」見出しと表を配置し、左列を `住所`（または `所在地`）、右列に住所を入力して公開します。

| 項目 | 内容 |
|:---|:---|
| 住所 | 福岡県福岡市中央区大濠公園1-2 |
| 駐車場 | あり（有料） |

### 任意：既存 DB へ緯度・経度フィールドを追加する場合

新規環境では `seed/seed.json` により自動作成されます。すでに稼働中の EmDash インスタンス（ローカルまたは本番）に後から追加する場合は、以下の CLI または管理画面（Schema UI）から `posts` コレクションへ追加します（未追加でも既存機能は正常に動作します）。

```sh
# ローカル開発サーバー起動中に追加する例
npx emdash schema add-field posts latitude --type=number --label="緯度（マップ用・任意）"
npx emdash schema add-field posts longitude --type=number --label="経度（マップ用・任意）"

# 本番環境へ追加する例（認証済みトークンが必要）
npx emdash schema add-field posts latitude --type=number --label="緯度（マップ用・任意）" --url https://fukuoka-runbase.com
npx emdash schema add-field posts longitude --type=number --label="経度（マップ用・任意）" --url https://fukuoka-runbase.com
```

---

## 3. Google Maps Platform の API キー取得・設定手順

### 料金・無料枠の目安

Google Maps Platform は SKU ごとの月間無料枠を提供しています（要請求先アカウント紐付け）。

- **Maps JavaScript API（Dynamic Maps）**: 月 10,000 ロードまで無料枠（Essentials）
- **Geocoding API**: 月 10,000 リクエストまで無料枠（Essentials）
  - 取得した座標は D1 に **25 日間キャッシュ**するため、記事数 100 件でも月間 100〜200 リクエスト程度で収まります。

> 意図しない課金を防ぐため、Google Cloud Console の「お支払い → 予算とアラート」で月額上限アラート（例: ¥500）を設定し、各 API の「割り当て（Quotas）」で 1 日あたりのリクエスト上限も設定しておくことを推奨します。

### ステップ 1: API の有効化

Google Cloud Console で対象プロジェクトを開き、「API とサービス → ライブラリ」から以下 2 つを有効化します。

1. **Maps JavaScript API**
2. **Geocoding API**

### ステップ 2: API キーを 2 本に分けて作成（セキュリティ推奨）

クライアント（ブラウザ）用とサーバー（Workers）用でキーを分離することで、不正利用と `REQUEST_DENIED` を防ぎます。

| 環境変数名 | 発行するキーの用途 | アプリケーション制限 | API 制限 |
|:---|:---|:---|:---|
| `GOOGLE_MAPS_API_KEY` | ブラウザでの地図描画用 | **ウェブサイト（HTTP リファラー）**<br>・`https://fukuoka-runbase.com/*`<br>・`https://*.fukuoka-runbase.com/*`<br>・`https://fukuoka-running-emdash.<subdomain>.workers.dev/*`<br>・`http://localhost/*`, `http://localhost:*/*`<br>・`http://127.0.0.1/*`, `http://127.0.0.1:*/*`<br>※ ドメイン中間のワイルドカード（`a.*.workers.dev/*`）は Google 仕様上マッチしないため不可 | **Maps JavaScript API** のみ |
| `GOOGLE_MAPS_GEOCODING_API_KEY` | サーバー側での住所→座標変換用 | **なし**（Cloudflare Workers は固定 IP ではないため）※シークレットとしてサーバー内に秘匿 | **Geocoding API** のみ |
| `GOOGLE_MAPS_MAP_ID`（任意） | 最新ピン（`AdvancedMarkerElement`）用 | — | GCP「Google Maps Platform → マップ管理」で **JavaScript / ベクター** の Map ID を作成して値を設定 |

※ `GOOGLE_MAPS_MAP_ID` を未設定のままでも、SVG マーカーでカテゴリ色分けピンはそのまま動作します。

### ステップ 3: 環境変数へ設定

#### ローカル開発（`.dev.vars`）

`.env.example` を参考に `.dev.vars` へ追記します（`.dev.vars` は Git 管理外）。

```dotenv
GOOGLE_MAPS_API_KEY=your_browser_maps_key
GOOGLE_MAPS_GEOCODING_API_KEY=your_server_geocoding_key
# 任意（ベクターマップ & AdvancedMarkerElement 有効化）
GOOGLE_MAPS_MAP_ID=your_vector_map_id
```

#### 本番環境（Cloudflare Workers）

`wrangler secret put` でシークレット登録します（`wrangler.jsonc` にキー実値を直接書かないでください）。

```sh
npx wrangler secret put GOOGLE_MAPS_API_KEY
npx wrangler secret put GOOGLE_MAPS_GEOCODING_API_KEY
# 任意
npx wrangler secret put GOOGLE_MAPS_MAP_ID
```

---

## 4. キャッシュ仕様と実装ファイル

- **D1 キャッシュテーブル**: `runspot_geocode_cache`（初回参照時に自動作成、期限インデックス `idx_runspot_geocode_cache_expires_at` 付き）
- **TTL**: 成功キャッシュ **25 日**（Google Maps Platform 利用規約の 30 日上限に対し安全マージンを確保、期限切れ検知時および 24 時間ごとの定期クリーンアップで削除）、該当なし（`ZERO_RESULTS`）ネガティブキャッシュ **24 時間**
- **耐障害性**: 1 回のページ表示あたりの未キャッシュ外部ジオコーディングは最大 15 件・並列 4・タイムアウト 4 秒に制限し、`REQUEST_DENIED` 等では残リクエストを即時中断します。API キー未設定や地図読み込みエラー時も、ページ自体はクラッシュせず登録スポット一覧を表示します。

### 関連ファイル

- `src/pages/runspot.astro` — `/runspot` ページ（サーバー側データ解決 + カテゴリカード維持）
- `src/components/runspot/RunspotMapSection.tsx` — インタラクティブ Google マップ UI
- `src/lib/google-maps-loader.ts` — Google Maps JS API 動的ローダー
- `src/lib/runspot-map.ts` — 住所抽出・正規化・カテゴリ絞り込み純粋関数
- `src/lib/runspot-geocode.ts` — D1 キャッシュ付き Google Geocoding API クライアント
- `docs/adr/001-runspot-map-location-resolution.md` — 座標解決・キャッシュ設計 ADR
- `docs/adr/002-runspot-map-testing-strategy.md` — テスト戦略 ADR
