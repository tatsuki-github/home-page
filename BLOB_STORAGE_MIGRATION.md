# Azure Blob Storage への画像移行ガイド

Azure Static Web Apps のサイズ制限 (250MB) を超えているため、画像を Azure Blob Storage に移動します。

## 前提条件

- Azure ストレージアカウントを作成済み
- ストレージアカウント名とアクセスキーを取得済み

## セットアップ手順

### 1. 環境変数の設定

`.env.local` ファイルを作成し、以下の変数を設定してください：

```bash
AZURE_STORAGE_ACCOUNT_NAME=your-storage-account-name
AZURE_STORAGE_ACCOUNT_KEY=your-storage-account-key
AZURE_CONTAINER_NAME=images
AZURE_ARTICLES_CONTAINER_NAME=articles
```

- `AZURE_ARTICLES_CONTAINER_NAME`: 記事（JSON）を保存するコンテナ名。省略時は `articles`。
- 画像用の `AZURE_CONTAINER_NAME` と同一ストレージアカウントを利用します。

### 2. 画像を Blob Storage にアップロード

```bash
npm run upload-images-to-blob
```

このコマンドで以下が実行されます：
- Azure Blob Storage に接続
- `public/images/` 内のすべてのファイルをアップロード
- コンテナが存在しない場合は自動作成

### 3. Markdown ファイルの画像パスを更新

```bash
npm run update-image-urls
```

このコマンドで以下が実行されます：
- すべての `.md` ファイルを処理
- `/images/` で始まるパスを Blob URL に変換
- `thumbnail` フィールドも更新

### 4. 動作確認

以下のコマンドで、すべての画像パスが更新されているか確認：

```bash
grep -R "blob.core.windows.net" content/posts | wc -l
```

### 5. ローカルテスト

```bash
npm run dev
```

ブラウザで画像が正常に表示されていることを確認してください。

### 6. デプロイ

```bash
npm run build
```

ビルドプロセスでは、`public/images/` は除外されるため、サイズが大幅に削減されます。

---

## 記事（posts）の Blob 移行

記事はローカルの `content/posts/` ではなく、Blob Storage の **articles** コンテナに保存されます。

### 既存記事を Blob に移行する手順

1. 上記のとおり環境変数を設定する（`AZURE_ARTICLES_CONTAINER_NAME` を設定するか、省略時は `articles` が使われます）。
2. ローカルの `content/posts/*.json` を Blob に一括アップロードする：
   ```bash
   npm run upload-posts-to-blob
   ```
3. アプリはすでに Blob を参照する実装になっているため、デプロイ後は Blob が正規の保存先になります。ローカルの `content/posts/` はバックアップとして残しておいても構いませんが、本番では参照されません。

## トラブルシューティング

### アップロード時に認証エラーが出る場合

- ストレージアカウント名が正しいか確認
- アクセスキーが有効か確認
- `.env.local` ファイルが正しく配置されているか確認

### 画像が表示されない場合

- Blob Storage のコンテナが公開アクセス設定になっているか確認
- Blob URL プレフィックスが正しいか確認：`https://{account-name}.blob.core.windows.net/images/`

### ビルドサイズを確認する方法

```bash
du -sh .next/standalone/public 2>/dev/null || echo "public ディレクトリなし"
```

## 参考リンク

- [Azure Storage SDK for Node.js](https://github.com/Azure/azure-sdk-for-js/tree/main/sdk/storage/storage-blob)
- [Azure Static Web Apps のサイズ制限](https://learn.microsoft.com/en-us/azure/static-web-apps/limits)
