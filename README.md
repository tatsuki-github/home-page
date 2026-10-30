# 福岡ランナーズ基地

Astro + EmDash 1.2.0で、移植元の画面を引き継いだサイトです。Cloudflare Workers / D1 / R2で稼働します。

- サイト: https://fukuoka-running-emdash.tatsuki-tsuchiyama.workers.dev
- 管理画面: https://fukuoka-running-emdash.tatsuki-tsuchiyama.workers.dev/_emdash/admin/
- 記事96件（公開90・下書き6）、固定ページ9件、画像等302点を移行済み。
- Google認証と既存の `ADMIN_EMAILS` を維持。匿名閲覧できる本文ページは `/blog` の一覧だけです。画像は従来どおり公開です。
- カスタムドメインの切り替えは行っていません。

## 開発・デプロイ

Node.js 24.15以上の24系、または `.nvmrc` / `package.json` に合うバージョンを使います。

```sh
npm ci
# .env.exampleを参考に、ローカルの秘密値を .dev.vars に設定
npm run dev
npm run check
npm test
npm run deploy
```

`wrangler.jsonc` に既存リソースの識別子を設定済みです。デプロイにはそのCloudflareアカウントへのWranglerログインが必要です。本番の秘密値はWorkers Secretsに登録し、 `.dev.vars` を配布しないでください。

Google OAuthの返却先は、サイトのオリジンに `/_emdash/api/auth/oauth/google/callback` を足したURLです。従来のOAuthクライアントを利用し、既存の返却先も維持しています。`EMDASH_SITE_URL` は本番URLと一致させます。`EMDASH_ENCRYPTION_KEY` はEmDash形式の既存キーを維持してください。キーの変更は暗号化済み情報に影響します。

## ChatGPTからMCPで記事を編集

ChatGPTのカスタムコネクタに、次の本番MCP URLを登録します。

```text
https://fukuoka-running-emdash.tatsuki-tsuchiyama.workers.dev/_emdash/api/mcp
```

認証方式はOAuthです。EmDashがクライアントを動的登録するため、コネクタのOAuth Client ID・Client Secretは空欄にします。サイトのGoogleログインに使うClient IDとは別の設定です。接続時には、許可済みのGoogleアカウントでログインし、EmDashの認可画面で記事・画像・スキーマの必要な権限を承認します。

MCPのOAuth discovery、クライアント登録、トークン交換はログイン前に到達できる必要があります。記事・管理API・認可画面は引き続き認証で保護します。`src/lib/access.ts` の公開経路を一括で `/_emdash/api/` に広げないでください。

「サインインサービスに登録できませんでした」と出る場合は、修正版をデプロイしてからコネクタを再接続してください。CloudflareがMCPやOAuthへのアクセスを403で拒否する場合は、対応するセキュリティイベントを確認し、これらの経路への正規のアクセスを許可する必要があります。

## ClaudeからMCPで記事を編集

Claude (claude.ai、Claude Desktop、Claude Code) から、このサイトのMCP経由で記事の読み書きができます。

### 接続方法

**Claude.ai / Claude Desktop:**

1. Settings → Integrations → Add Custom Connector
2. Server URL: `https://fukuoka-running-emdash.tatsuki-tsuchiyama.workers.dev/_emdash/api/mcp`
3. Authentication: OAuth 2.0
4. Client ID / Client Secret: 空欄 (EmDashが動的登録します)
5. Connectをクリックし、許可済みのGoogleアカウントでログインして、記事・画像・スキーマへのアクセスを承認

**Claude Code (Remote MCP):**

`claude_desktop_config.json` または `.claude/mcp.json` に次を追加:

```json
{
  "mcpServers": {
    "fukuoka-running": {
      "url": "https://fukuoka-running-emdash.tatsuki-tsuchiyama.workers.dev/_emdash/api/mcp",
      "oauth": {
        "authorizationEndpoint": "https://fukuoka-running-emdash.tatsuki-tsuchiyama.workers.dev/_emdash/oauth/authorize",
        "tokenEndpoint": "https://fukuoka-running-emdash.tatsuki-tsuchiyama.workers.dev/_emdash/api/oauth/token",
        "clientRegistration": {
          "type": "dynamic",
          "endpoint": "https://fukuoka-running-emdash.tatsuki-tsuchiyama.workers.dev/_emdash/api/oauth/register"
        }
      }
    }
  }
}
```

### 利用可能な操作

接続後、Claudeに次のような依頼ができます:

- 「下書きの記事を一覧表示して」
- 「『タイトル』という記事の内容を教えて」
- 「この記事のタイトルを『新しいタイトル』に変更して、下書きに保存して」
- 「新しい記事を下書きで作成して」

記事の公開は明示的に依頼されたときだけ実行されます。通常の変更は自動的に下書きとして保存されます。

### デプロイ

この修正版をClaudeから利用するには、変更をmainブランチにマージした後、本番環境へのデプロイが必要です:

```sh
npm run deploy
```

CloudflareのWAFがOAuth discoveryパスを拒否する場合は、Cloudflare Dashboardで該当するセキュリティイベントを確認し、`/.well-known/oauth-*` への正規アクセスを許可してください。

ローカルでは、開発サーバーを起動してから次のテストで、OAuthクライアント登録・PKCE・トークン更新・MCP経由の下書き編集まで確認できます。ローカルの開発用ログインを使い、Googleの秘密値や本番の記事にはアクセスしません。

```sh
npm run test:mcp-oauth
```

## ローカルCodexから記事を編集

ローカルCodexでは、下記のセットアップで `.codex/config.toml` にEmDashの公式MCPエンドポイント `/_emdash/api/mcp` と記事編集用トークンの認証ヘルパーを登録できます。例えば「○○の記事のこの段落を直して、下書きに保存して」と依頼できます。この設定はChatGPTのカスタムコネクタには引き継がれません。

接続用トークンは `.emdash/editorial-token.json` に0600で保管し、Gitには含めません。記事・画像の読み書きとスキーマ参照に絞ったトークンです。管理設定・ユーザー管理へのアクセスはありません。認証ヘルパーの出力は秘密値なので、手動で実行してログに残さないでください。

MCP設定がまだ読み込まれていないチャットでは、同じMCPをCLIから利用できます。

```sh
npm run cms -- tools
npm run cms -- content_get /absolute/path/get-article.json
npm run cms -- content_update /absolute/path/update-article.json
```

取得用JSON例:

```json
{"collection":"posts","id":"kiji-2305-01"}
```

更新は、必ず先に `content_get` で取得した最新の `_rev` を使い、変更するフィールドだけ送ります。

```json
{"collection":"posts","id":"kiji-2305-01","_rev":"取得した値","data":{"title":"修正したタイトル"}}
```

`status` を省略すると公開記事への変更も下書きとして保存され、公開版は保持されます。公開を明示的に依頼されたときだけ、再取得した `_rev` を指定して `content_publish` を実行します。競合時は上書きせず再取得します。新規記事の本文はMarkdownを渡せます。既存記事や固定ページでは、段組みや画像を維持するためPortable Textの該当ブロックを編集します。固定ページの `layout_` で始まるブロックキーを保持すると、元の位置・装飾で文言が更新されます。

`.codex/config.toml` はこの端末の実パスを含むローカル設定で、テンプレートだけGitに含めます。別の端末では、管理者トークンを設定して `EMDASH_URL=対象URL npx tsx scripts/setup-codex-editor.ts` を実行すると、編集用トークンと接続設定を作成できます。不要になったトークンは管理画面のAPI Tokensから失効できます。

## 画面の継承

- `src/styles/site.css`: Tailwind CSS v4とデザイン変数。ブランドカラーはベース `#f3efe4`、メイン `#5e6b3a`、アクセント `#e8772e`。既存の固定ページとの互換のため、オリーブを `--green-*`、オレンジを `--mustard-*` の変数名で持ちます。
- `public/images/brand/`: 確定ロゴの書き出し（文字のみ・BOX・WITHLETE表記あり・ガレージ）とアイコン。
- フォント: 指定書体（TA-kokoro_no2 / aomushi）のWeb用データは未導入です。`M PLUS Rounded 1c` と `Allerta Stencil` で代替し、`site.css` 末尾の `--font-display` / `--font-oswald` を差し替えると全体に反映されます。
- `src/original/`: 移植元のReact部品。Next専用部分をリンク・画像・ルーターの小さな互換層へ置換。
- `src/data/fixed-layouts.json`: 元の固定ページ配置と、編集可能な本文ブロックの対応。
- `src/data/article-layouts.json`: 移行時の記事HTML。本文が移行時のPortable Textと同じ場合にだけ使用し、元の表・段組み・装飾を維持。編集後は現在のEmDash本文を描画。
- `legacy/`: 元のNext.jsソースとREADME。稼働アプリには含めません。

ホームの動画は元と同じYouTube RSSから取得します。競技場カレンダーのIDは移植元と同じ値のため、外部カレンダーの内容や提供状況は管理元に依存します。

## 移行と検証

移行元のAzure JSONとバイナリを `data/migration/` に保存し、チェックサムと再開用進捗を保持しています。このフォルダもGitには含めません。

```sh
npm run migrate:export
npx tsx scripts/export-fixed-pages.ts
npx tsx scripts/create-seed.ts
# 対象環境用の一時管理者トークンを設定してから実行
EMDASH_URL=https://your-site.example npm run migrate:import
EMDASH_URL=https://your-site.example npm run migrate:verify
EMDASH_URL=https://your-site.example npm run test:e2e
```

`prepare-editorial.ts` は初期移行専用です。固定ページとメニューを元の配置へ接続するため、運用開始後には再実行しないでください。`migrate:layouts` も移行元スナップショットからの再生成専用で、通常のビルドには不要です。

検証では記事の本文全文・日付・タグ・カテゴリ・公開状態と、画像のサイズ・ハッシュを照合します。ブラウザでは元サイトとPC/スマートフォンの主要寸法、メニュー、Googleログイン、管理画面を確認しました。検証記事はごみ箱へ移動し、検証画像は削除済みです。
