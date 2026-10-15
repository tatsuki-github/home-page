import 'dotenv/config';
import { config as loadEnv } from 'dotenv';
import { BlobServiceClient, StorageSharedKeyCredential } from '@azure/storage-blob';
import { createHash } from 'node:crypto';
import { mkdir, writeFile, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
loadEnv({ path: '.env.local', quiet: true });
const root = path.resolve('data/migration');
await mkdir(path.join(root, 'assets'), { recursive: true });
const account = process.env.AZURE_STORAGE_ACCOUNT_NAME;
const key = process.env.AZURE_STORAGE_ACCOUNT_KEY;
if (!account || !key) throw new Error('Azure source credentials are required');
const service = new BlobServiceClient(`https://${account}.blob.core.windows.net`, new StorageSharedKeyCredential(account, key));
const sha = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');
const posts: unknown[] = [];
const articles = service.getContainerClient(process.env.AZURE_ARTICLES_CONTAINER_NAME || 'articles');
for await (const blob of articles.listBlobsFlat()) {
  if (!blob.name.endsWith('.json')) continue;
  posts.push(JSON.parse((await articles.getBlobClient(blob.name).downloadToBuffer()).toString('utf8')));
}
await writeFile(path.join(root, 'posts.json'), JSON.stringify(posts, null, 2), { mode: 0o600 });
const assets: { source: string; aliases: string[]; filename: string; mime: string; file: string; bytes: number; sha256: string }[] = [];
const images = service.getContainerClient(process.env.AZURE_CONTAINER_NAME || 'images');
const blobs = []; for await (const blob of images.listBlobsFlat()) blobs.push(blob);
for (let offset = 0; offset < blobs.length; offset += 4) {
  await Promise.all(blobs.slice(offset, offset + 4).map(async blob => {
    const local = 'assets/' + createHash('sha256').update(blob.name).digest('hex') + path.extname(blob.name).toLowerCase();
    const filepath = path.join(root, local);
    let bytes: Buffer;
    try { bytes = await readFile(filepath); if (bytes.length !== blob.properties.contentLength) throw new Error('size'); }
    catch { bytes = await images.getBlobClient(blob.name).downloadToBuffer(); await writeFile(filepath, bytes, { mode: 0o600 }); }
    const source = images.getBlobClient(blob.name).url;
    assets.push({ source, aliases: [source, source.replace('https:', 'http:'), `/images/${blob.name}`, `/api/image/${blob.name}`], filename: blob.name.split('/').pop()!, mime: blob.properties.contentType || 'application/octet-stream', file: local, bytes: bytes.length, sha256: sha(bytes) });
  }));
  console.log(`Azure assets: ${Math.min(offset + 4, blobs.length)}/${blobs.length}`);
}
// Include local-only staff portraits, logo and PDF as well as the 314 Azure objects.
async function localAssets(dir: string) {
  for (const item of await readdir(dir, { withFileTypes: true })) {
    if (item.name.startsWith('.')) continue;
    const file = path.join(dir, item.name); if (item.isDirectory()) { await localAssets(file); continue; }
    const source = '/' + file.replaceAll(path.sep, '/').replace(/^public\//, '');
    const bytes = await readFile(file); const local = 'assets/local-' + sha(bytes) + path.extname(file).toLowerCase();
    await writeFile(path.join(root, local), bytes, { mode: 0o600 });
    const ext = path.extname(file).toLowerCase(); const mime = ({ '.png': 'image/png', '.webp': 'image/webp', '.pdf': 'application/pdf', '.jpg': 'image/jpeg' } as Record<string, string>)[ext] || 'application/octet-stream';
    assets.push({ source, aliases: [source], filename: item.name, mime, file: local, bytes: bytes.length, sha256: sha(bytes) });
  }
}
await localAssets('public/images');
assets.sort((a, b) => a.source.localeCompare(b.source));
const manifest = { exportedAt: new Date().toISOString(), postCount: posts.length, azureAssetCount: blobs.length, assets };
await writeFile(path.join(root, 'manifest.json'), JSON.stringify(manifest, null, 2), { mode: 0o600 });
console.log(`Export complete: ${posts.length} articles, ${blobs.length} Azure assets + ${assets.length - blobs.length} local assets. Source data was not modified.`);
