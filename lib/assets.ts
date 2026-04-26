/**
 * 公開画像 URL（Azure Blob）。クライアント・サーバ両方で利用可。
 * NEXT_PUBLIC_AZURE_STORAGE_ACCOUNT_NAME が未設定の場合は同一オリジン相対パス。
 */
export function getPublicImageUrl(path: string, container?: string): string {
  const account = process.env.NEXT_PUBLIC_AZURE_STORAGE_ACCOUNT_NAME ?? '';
  const c = container ?? process.env.NEXT_PUBLIC_AZURE_CONTAINER_NAME ?? 'images';
  const p = path.startsWith('/') ? path.slice(1) : path;
  if (account) {
    return `https://${account}.blob.core.windows.net/${c}/${p}`;
  }
  return `/${c}/${p}`;
}

/** Azure Blob / Supabase Storage の「絶対 URL のまま扱う」サムネ判定 */
export function isHostedThumbnailUrl(thumbnail: string): boolean {
  if (thumbnail.includes('blob.core.windows.net')) {
    return true;
  }
  if (thumbnail.includes('.supabase.co/') && thumbnail.includes('/storage/')) {
    return true;
  }
  return false;
}

/** フォールバック用（noimage 等） */
export function getDefaultNoImageUrl(): string {
  return getPublicImageUrl('noimage.webp');
}
