# 福岡ランナーズ基地（home-page）

ランニング情報サイト **[fukuoka-runbase.com](https://fukuoka-runbase.com)** の刷新・本番運用リポジトリです。  
**Astro + EmDash 1.2.0 + Cloudflare Workers / D1 / R2** で稼働し、**OAuth 2.0 (PKCE) 対応 Remote MCP** と **デプロイ後スモークテスト＆自動リバート**、**GCP + Terraform による自律型 Issue 修正パイプライン** を備えています。

## 主な成果・技術ハイライト

- **無停止移行 & データ整合性検証**: 記事 96 件（公開 90・下書き 6）、固定ページ 9 件、画像等 302 点を移行。本文全文・日付・タグ・カテゴリ・公開状態と画像サイズ/ハッシュを照合済み。
- **OAuth 2.0 (PKCE) Remote MCP 連携**: AI エージェント（ChatGPT / Claude / Codex）から動的クライアント登録＋PKCE 認証で安全に下書き作成・編集が可能。記事・管理 API は認証で保護し、`src/lib/access.ts` の公開経路を最小化。
- **運用自動化 & ガードレール**:
  - 本番デプロイ後の自動スモークテストと失敗時の自動リバートワークフロー（GitHub Actions）
  - GCP（Cloud Scheduler / Cloud Run Jobs / Firestore / Secret Manager）＋ Terraform による自律型 Issue 修正パイプライン（`issue-fixer/`, `infra/`）

## アーキテクチャ概要

```mermaid
flowchart LR
  Visitor["閲覧者 / 管理者"] --> CF["Cloudflare Workers<br/>(Astro + EmDash)"]
  CF --> D1["D1 (SQLite)"]
  CF --> R2["R2 (Media)"]
  AI["AI Agent<br/>(ChatGPT / Claude / Codex)"] -->|"OAuth 2.0 PKCE<br/>Remote MCP"| CF
  GH["GitHub Actions"] -->|"Post-deploy Smoke Test<br/>& Auto-Revert"| CF
  GCP["GCP (Terraform)<br/>issue-fixer"] -. "Issue 解析・PR作成" .-> GH
```

## ローカル開発・検証

Node.js 24.15 以上の 24 系、または `.nvmrc` / `package.json` に合うバージョンを使用します。

```sh
npm ci
# .env.example を参考にローカル設定を .dev.vars へ作成
npm run dev
npm run check
npm test
npm run test:mcp-oauth
```

- 本番の秘密値は Cloudflare Workers Secrets に登録し、`.dev.vars` は配布しないでください。
- `wrangler.jsonc` にカスタムドメイン `fukuoka-runbase.com` を設定済み。
- **公開サイト認証の切り替え**: `wrangler.jsonc`（`vars.SITE_AUTH_REQUIRED`）または `.dev.vars` の `SITE_AUTH_REQUIRED` を `true`（既定・未設定時も保護）から `false` に変更すると、公開ページのログイン保護が外れます。`/_emdash/admin/*`・`/_emdash/oauth/authorize`・`/_emdash/api/*`（既存の公開経路を除く）・`/api/*` は `SITE_AUTH_REQUIRED=false` でも引き続き認証必須です。

## 詳細ドキュメント

- **ランスポットマップ（Google マップ）設定・運用手順**: [docs/runspot-map.md](docs/runspot-map.md)
- **設計判断記録（ADR）**: `docs/adr/`
- **MCP / AI エージェント接続手順（ChatGPT / Claude / Codex）**: [docs/mcp-setup.md](docs/mcp-setup.md)
- **運用・障害対応ドキュメント**: `docs/ops/`
- **画面継承・デザイン設計**:
  - `src/styles/site.css`: Tailwind CSS v4 + デザイントークン
  - `src/original/`: 移植元 React コンポーネント（Astro 互換層）
  - `src/data/fixed-layouts.json` / `src/data/article-layouts.json`: 固定ページ・移行記事レイアウト定義
- **移行スクリプト**: `npm run migrate:export` / `migrate:import` / `migrate:verify`（`prepare-editorial.ts` は初期移行専用のため運用開始後は再実行不可）
