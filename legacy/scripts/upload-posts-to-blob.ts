import 'dotenv/config';
import { readdir, readFile } from 'fs/promises';
import path from 'path';
import { config } from '@/lib/config';
import { ensureContainerExists, uploadArticleBlob } from '@/lib/blob/articles-client';

async function uploadPostsToBlob(): Promise<void> {
  const dir = config.posts.directory;
  let files: string[];
  try {
    files = await readdir(dir);
  } catch (err) {
    console.error(`❌ ディレクトリの読み取りに失敗しました: ${dir}`);
    console.error(err);
    process.exit(1);
  }

  const jsonFiles = files.filter((f) => f.endsWith('.json'));
  if (jsonFiles.length === 0) {
    console.log(`⚠️ ${dir} に JSON ファイルがありません`);
    process.exit(0);
  }

  try {
    await ensureContainerExists();
    console.log(`✅ コンテナ '${config.posts.articlesContainerName}' を確認しました`);
  } catch (err) {
    console.error('❌ Azure Storage の接続に失敗しました');
    console.error('AZURE_STORAGE_ACCOUNT_NAME と AZURE_STORAGE_ACCOUNT_KEY を設定してください');
    console.error(err);
    process.exit(1);
  }

  let uploaded = 0;
  for (const file of jsonFiles) {
    const filePath = path.join(dir, file);
    const content = await readFile(filePath, 'utf-8');
    await uploadArticleBlob(file, content);
    uploaded++;
    console.log(`✅ アップロード: ${file}`);
  }

  console.log(`\n✨ 完了: ${uploaded} 件の記事を Blob にアップロードしました`);
}

uploadPostsToBlob();
