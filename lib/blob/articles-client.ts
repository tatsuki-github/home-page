import { BlobServiceClient } from '@azure/storage-blob';
import { config } from '@/lib/config';

function getBlobServiceClient(): BlobServiceClient {
  const account = process.env.AZURE_STORAGE_ACCOUNT_NAME;
  const key = process.env.AZURE_STORAGE_ACCOUNT_KEY;

  if (!account || !key) {
    throw new Error('Azure Storage credentials not configured');
  }

  const connectionString = `DefaultEndpointsProtocol=https;AccountName=${account};AccountKey=${key};EndpointSuffix=core.windows.net`;
  return BlobServiceClient.fromConnectionString(connectionString);
}

function getArticlesContainerName(): string {
  return config.posts.articlesContainerName;
}

/**
 * 記事用コンテナが存在しない場合は作成する。
 */
export async function ensureContainerExists(): Promise<void> {
  const client = getBlobServiceClient();
  const containerClient = client.getContainerClient(getArticlesContainerName());
  await containerClient.createIfNotExists();
}

/**
 * 記事用コンテナ内の .json  blob 名の一覧を返す。
 */
export async function listArticleBlobNames(): Promise<string[]> {
  const client = getBlobServiceClient();
  const containerClient = client.getContainerClient(getArticlesContainerName());
  const names: string[] = [];
  for await (const item of containerClient.listBlobsFlat()) {
    if (item.name.endsWith('.json')) {
      names.push(item.name);
    }
  }
  return names;
}

/**
 * 指定した名前の blob の内容を UTF-8 文字列で取得する。
 * blob が存在しない場合はエラーを throw する。
 */
export async function downloadArticleBlob(name: string): Promise<string> {
  const client = getBlobServiceClient();
  const containerClient = client.getContainerClient(getArticlesContainerName());
  const blobClient = containerClient.getBlockBlobClient(name);
  const buffer = await blobClient.downloadToBuffer();
  return buffer.toString('utf-8');
}

/**
 * 指定した名前で blob に文字列をアップロードする。
 */
export async function uploadArticleBlob(name: string, content: string): Promise<void> {
  const client = getBlobServiceClient();
  const containerClient = client.getContainerClient(getArticlesContainerName());
  const blobClient = containerClient.getBlockBlobClient(name);
  const buffer = Buffer.from(content, 'utf-8');
  await blobClient.upload(buffer, buffer.length, {
    blobHTTPHeaders: { blobContentType: 'application/json' },
  });
}

/**
 * 指定した名前の blob を削除する。
 * blob が存在しない場合もエラーにしない（冪等）。deleteIfExists が未存在時は false を返すだけ。
 */
export async function deleteArticleBlob(name: string): Promise<void> {
  const client = getBlobServiceClient();
  const containerClient = client.getContainerClient(getArticlesContainerName());
  const blobClient = containerClient.getBlockBlobClient(name);
  await blobClient.deleteIfExists();
}
