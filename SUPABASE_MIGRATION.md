# Supabase 移行ガイド（記事のみ）

記事は **Supabase Postgres の `public.posts` テーブル**へ移行し、画像は **Azure Blob Storage を継続利用**する。

## 1. スキーマの適用

1. [Supabase ダッシュボード](https://supabase.com/dashboard)の SQL エディタで、次を実行するか、CLI で `supabase db push` 等でマイグレーションを当てる。

- マイグレーションファイル:
  - [`supabase/migrations/20260426120000_init_posts_and_storage.sql`](supabase/migrations/20260426120000_init_posts_and_storage.sql)

2. `public.posts` テーブルとインデックスが作成されていることを確認。

## 2. 環境変数

[`.env.example`](.env.example) を参考に、少なくとも次を設定する。

- `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY`（サーバのみ。クライアントに埋めない）
- `AZURE_STORAGE_ACCOUNT_NAME` / `AZURE_STORAGE_ACCOUNT_KEY` / `AZURE_CONTAINER_NAME`（画像API用）
- `NEXT_PUBLIC_AZURE_STORAGE_ACCOUNT_NAME` / `NEXT_PUBLIC_AZURE_CONTAINER_NAME`（フロント画像URL用）

## 3. データ移行（Azure からの取り込み）

Azure 側の接続情報がまだ有効な環境で:

```bash
# 記事 JSON のみ Postgres へ（画像URLは Azure のまま保持）
npx tsx scripts/migrate-azure-to-supabase.ts
```

必要な環境変数（`.env.local` 等）:

- `AZURE_STORAGE_ACCOUNT_NAME`, `AZURE_STORAGE_ACCOUNT_KEY`
- `AZURE_ARTICLES_CONTAINER_NAME`（省略時 `articles`）
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`

## 4. 動作確認

- トップ / ブログ / 管理画面 / 画像アップロード（Azure）
- `npm run build` が通ること

## 5. 旧ドキュメント

[Azure 向け手順](BLOB_STORAGE_MIGRATION.md)はレガシー参照用として残る場合があります。新規作業は本ドキュメントを優先してください。
