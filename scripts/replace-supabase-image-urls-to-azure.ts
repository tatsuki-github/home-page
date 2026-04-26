import 'dotenv/config';
import { getSupabaseServiceClient } from '../lib/supabase/service';

type PostRow = {
  slug: string;
  thumbnail: string | null;
  content: string | null;
  html_content: string | null;
};

function getAzurePrefix(): string {
  const account =
    process.env.AZURE_STORAGE_ACCOUNT_NAME ||
    process.env.NEXT_PUBLIC_AZURE_STORAGE_ACCOUNT_NAME;
  const container =
    process.env.AZURE_CONTAINER_NAME ||
    process.env.NEXT_PUBLIC_AZURE_CONTAINER_NAME ||
    'images';
  if (!account) {
    throw new Error(
      'AZURE_STORAGE_ACCOUNT_NAME or NEXT_PUBLIC_AZURE_STORAGE_ACCOUNT_NAME is required'
    );
  }
  return `https://${account}.blob.core.windows.net/${container}/`;
}

function replaceSupabaseImageUrls(text: string, azurePrefix: string): string {
  // 例: https://<ref>.supabase.co/storage/v1/object/public/images/foo.png
  // 例: https://<ref>.supabase.co/storage/v1/object/public/custom-bucket/foo.png
  return text.replace(
    /https:\/\/[a-z0-9-]+\.supabase\.co\/storage\/v1\/object\/public\/[^/\s)"]+\/([^\s)"]+)/gi,
    `${azurePrefix}$1`
  );
}

async function main() {
  const apply = process.argv.includes('--apply');
  const limitArg = process.argv.find((a) => a.startsWith('--limit='));
  const limit = limitArg ? Number(limitArg.split('=')[1]) : undefined;
  if (limitArg && (!Number.isFinite(limit) || (limit as number) <= 0)) {
    throw new Error(`Invalid --limit value: ${limitArg}`);
  }

  const supabase = getSupabaseServiceClient();
  const azurePrefix = getAzurePrefix();
  const pageSize = 500;
  let from = 0;
  let total = 0;
  let changed = 0;
  let updated = 0;

  console.log(
    apply
      ? `Apply mode: replace Supabase image URLs -> ${azurePrefix}`
      : `Dry-run mode: replace Supabase image URLs -> ${azurePrefix}`
  );

  while (true) {
    const to = from + pageSize - 1;
    const { data, error } = await supabase
      .from('posts')
      .select('slug,thumbnail,content,html_content')
      .order('slug', { ascending: true })
      .range(from, to);

    if (error) {
      throw new Error(`Failed to fetch posts: ${error.message}`);
    }
    const rows = (data || []) as PostRow[];
    if (rows.length === 0) {
      break;
    }

    for (const row of rows) {
      total++;
      const nextThumbnail = row.thumbnail
        ? replaceSupabaseImageUrls(row.thumbnail, azurePrefix)
        : row.thumbnail;
      const nextContent = row.content
        ? replaceSupabaseImageUrls(row.content, azurePrefix)
        : row.content;
      const nextHtml = row.html_content
        ? replaceSupabaseImageUrls(row.html_content, azurePrefix)
        : row.html_content;

      const isChanged =
        nextThumbnail !== row.thumbnail ||
        nextContent !== row.content ||
        nextHtml !== row.html_content;

      if (!isChanged) {
        continue;
      }
      changed++;
      console.log(`- ${row.slug}`);

      if (apply) {
        const { error: updateError } = await supabase
          .from('posts')
          .update({
            thumbnail: nextThumbnail,
            content: nextContent,
            html_content: nextHtml,
          })
          .eq('slug', row.slug);
        if (updateError) {
          throw new Error(`Failed to update ${row.slug}: ${updateError.message}`);
        }
        updated++;
      }

      if (limit && changed >= limit) {
        console.log(`Reached --limit=${limit}. Stopping early.`);
        console.log(
          apply
            ? `Updated ${updated}/${changed} changed rows (scanned: ${total}).`
            : `Would update ${changed} rows (scanned: ${total}).`
        );
        return;
      }
    }

    from += rows.length;
  }

  console.log(
    apply
      ? `Done. Updated ${updated}/${changed} changed rows (scanned: ${total}).`
      : `Done (dry-run). Would update ${changed} rows (scanned: ${total}).`
  );
  if (!apply) {
    console.log('Run with --apply to persist changes.');
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
