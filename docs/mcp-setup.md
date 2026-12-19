# MCP / AI エージェント接続手順（福岡ランナーズ基地）

このサイトは EmDash 公式の Remote MCP エンドポイント（`/_emdash/api/mcp`）を公開しており、OAuth 2.0 (PKCE) で安全に記事の下書き作成・編集ができます。

## ChatGPT から MCP で記事を編集

ChatGPT のカスタムコネクタに、次の本番 MCP URL を登録します。

```text
https://fukuoka-runbase.com/_emdash/api/mcp
```

認証方式は OAuth です。EmDash がクライアントを動的登録するため、コネクタの OAuth Client ID・Client Secret は空欄にします。サイトの Google ログインに使う Client ID とは別の設定です。接続時には許可済みの Google アカウントでログインし、EmDash の認可画面で記事・画像・スキーマの必要な権限を承認します。

MCP の OAuth discovery、クライアント登録、トークン交換はログイン前に到達できる必要があります。記事・管理 API・認可画面は引き続き認証で保護します。`src/lib/access.ts` の公開経路を一括で `/_emdash/api/` に広げないでください。

「サインインサービスに登録できませんでした」と出る場合は、修正版をデプロイしてからコネクタを再接続してください。Cloudflare が MCP や OAuth へのアクセスを 403 で拒否する場合は、対応するセキュリティイベントを確認し、これらの経路への正規のアクセスを許可する必要があります。

## Claude から MCP で記事を編集

Claude (claude.ai、Claude Desktop、Claude Code) から、このサイトの MCP 経由で記事の読み書きができます。

### 接続方法

**Claude.ai / Claude Desktop:**

1. Settings → Integrations → Add Custom Connector
2. Server URL: `https://fukuoka-runbase.com/_emdash/api/mcp`
3. Authentication: OAuth 2.0
4. Client ID / Client Secret: 空欄（EmDash が動的登録します）
5. Connect をクリックし、許可済みの Google アカウントでログインして権限を承認

**Claude Code (Remote MCP):**

```json
{
  "mcpServers": {
    "fukuoka-running": {
      "url": "https://fukuoka-runbase.com/_emdash/api/mcp",
      "oauth": {
        "authorizationEndpoint": "https://fukuoka-runbase.com/_emdash/oauth/authorize",
        "tokenEndpoint": "https://fukuoka-runbase.com/_emdash/api/oauth/token",
        "clientRegistration": {
          "type": "dynamic",
          "endpoint": "https://fukuoka-runbase.com/_emdash/api/oauth/register"
        }
      }
    }
  }
}
```

### ローカル検証

ローカルでは開発サーバーを起動してから次を実行すると、OAuth クライアント登録・PKCE・トークン更新・MCP 経由の下書き編集まで確認できます。

```sh
npm run test:mcp-oauth
```

## ローカル Codex から記事を編集

`.codex/config.toml` に EmDash の公式 MCP エンドポイント `/_emdash/api/mcp` と記事編集用トークンの認証ヘルパーを登録できます。接続用トークンは `.emdash/editorial-token.json` に `0600` で保管し、Git には含めません。

CLI から直接利用する場合の例：

```sh
npm run cms -- tools
npm run cms -- content_get /absolute/path/get-article.json
npm run cms -- content_update /absolute/path/update-article.json
```

更新は必ず先に `content_get` で取得した最新の `_rev` を使い、変更するフィールドだけ送ります。`status` を省略すると下書き保存となり、公開版は保持されます。
