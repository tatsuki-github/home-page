import 'dotenv/config';
import fs from 'fs';
import path from 'path';

// Map missing blob filenames to their original WordPress URLs
const MISSING_BLOB_URL_FALLBACKS: Record<string, string> = {
  '名称未設定のデザイン-5.png': 'https://fabpro.jp/wp-content/uploads/2022/03/名称未設定のデザイン-5-1024x633.png',
  '名称未設定のデザイン-7.png': 'https://fabpro.jp/wp-content/uploads/2022/03/名称未設定のデザイン-7-1024x633.png',
  '名称未設定のデザイン-8.png': 'https://fabpro.jp/wp-content/uploads/2022/03/名称未設定のデザイン-8-1024x633.png',
  '名称未設定のデザイン-9.png': 'https://fabpro.jp/wp-content/uploads/2022/03/名称未設定のデザイン-9-1024x633.png',
  '名称未設定のデザイン-10.png': 'https://fabpro.jp/wp-content/uploads/2022/03/名称未設定のデザイン-10-1024x633.png',
  '名称未設定のデザイン-11.png': 'https://fabpro.jp/wp-content/uploads/2022/03/名称未設定のデザイン-11-1024x633.png',
  '名称未設定のデザイン-12.png': 'https://fabpro.jp/wp-content/uploads/2022/03/名称未設定のデザイン-12-1024x633.png',
  '名称未設定のデザイン-13.png': 'https://fabpro.jp/wp-content/uploads/2022/03/名称未設定のデザイン-13-1024x633.png',
  '名称未設定のデザイン-14.png': 'https://fabpro.jp/wp-content/uploads/2022/03/名称未設定のデザイン-14-1024x633.png',
  '名称未設定のデザイン-15.png': 'https://fabpro.jp/wp-content/uploads/2022/03/名称未設定のデザイン-15-1024x633.png',
  '名称未設定のデザイン-17.png': 'https://fabpro.jp/wp-content/uploads/2022/03/名称未設定のデザイン-17-1024x633.png',
  '名称未設定のデザイン-18.png': 'https://fabpro.jp/wp-content/uploads/2022/03/名称未設定のデザイン-18-1024x633.png',
  '名称未設定のデザイン-19.png': 'https://fabpro.jp/wp-content/uploads/2022/03/名称未設定のデザイン-19-1024x633.png',
  '名称未設定のデザイン-20.png': 'https://fabpro.jp/wp-content/uploads/2022/03/名称未設定のデザイン-20-1024x633.png',
  '名称未設定のデザイン-21.png': 'https://fabpro.jp/wp-content/uploads/2022/03/名称未設定のデザイン-21-1024x633.png',
  '名称未設定のデザイン-22.png': 'https://fabpro.jp/wp-content/uploads/2022/03/名称未設定のデザイン-22-1024x633.png',
  '名称未設定のデザイン-23.png': 'https://fabpro.jp/wp-content/uploads/2022/03/名称未設定のデザイン-23-1024x633.png',
  '名称未設定のデザイン-24.png': 'https://fabpro.jp/wp-content/uploads/2022/03/名称未設定のデザイン-24-1024x633.png',
  '名称未設定のデザイン-25.png': 'https://fabpro.jp/wp-content/uploads/2022/03/名称未設定のデザイン-25-1024x633.png',
  '名称未設定のデザイン-26.png': 'https://fabpro.jp/wp-content/uploads/2022/03/名称未設定のデザイン-26-1024x633.png',
  '名称未設定のデザイン-27.png': 'https://fabpro.jp/wp-content/uploads/2022/03/名称未設定のデザイン-27-1024x633.png',
  '名称未設定のデザイン-28.png': 'https://fabpro.jp/wp-content/uploads/2022/03/名称未設定のデザイン-28-1024x633.png',
  '名称未設定のデザイン-29.png': 'https://fabpro.jp/wp-content/uploads/2022/03/名称未設定のデザイン-29-1024x633.png',
  '6748.pdf': 'https://fabpro.jp/wp-content/uploads/2022/06/6748.pdf',
};

async function download(url: string, outPath: string): Promise<boolean> {
  const encoded = encodeURI(url);
  const res = await fetch(encoded, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36',
      Referer: 'https://fabpro.jp/',
    },
  });
  if (!res.ok) return false;
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(outPath, buf);
  return true;
}

function extractUrlsFromXml(xmlPath: string): Map<string, string> {
  const map = new Map<string, string>();
  if (!fs.existsSync(xmlPath)) return map;
  const xml = fs.readFileSync(xmlPath, 'utf-8');
  const regex = /https?:\/\/fabpro\.jp\/wp-content\/uploads\/[^\s"'>)]+/g;
  const matches = xml.match(regex) || [];
  for (const url of matches) {
    const filename = url.split('/').pop()?.split('?')[0];
    if (!filename) continue;
    if (filename.includes('名称未設定のデザイン-')) {
      map.set(filename, url);
    }
    if (filename === '6748.pdf' || filename.startsWith('6748-pdf')) {
      map.set(filename, url);
    }
  }
  return map;
}

async function main() {
  const imagesDir = path.join(process.cwd(), 'public', 'images');
  fs.mkdirSync(imagesDir, { recursive: true });

  const xmlPath = path.join(process.cwd(), 'temp', 'fabprojp.WordPress.2026-01-24.xml');
  const xmlUrls = extractUrlsFromXml(xmlPath);

  let ok = 0;
  let fail = 0;
  for (const [filename, url] of Object.entries(MISSING_BLOB_URL_FALLBACKS)) {
    const outPath = path.join(imagesDir, filename);
    if (fs.existsSync(outPath)) {
      continue;
    }
    const candidates: string[] = [];
    // Prefer XML-derived URLs if available
    if (xmlUrls.has(filename)) {
      candidates.push(xmlUrls.get(filename)!);
    }
    // Also try any size variants found in XML
    const baseKey = filename.replace(/\.png$/i, '');
    for (const [key, value] of xmlUrls.entries()) {
      if (key.startsWith(baseKey) && !candidates.includes(value)) {
        candidates.push(value);
      }
    }
    // Default fallback URL
    candidates.push(url);
    // Try jpg variants if png fails
    if (filename.toLowerCase().endsWith('.png')) {
      candidates.push(url.replace(/\.png$/i, '.jpg'));
      candidates.push(url.replace(/\.png$/i, '-1024x633.jpg'));
      candidates.push(url.replace(/-1024x633\.png$/i, '.png'));
    }

    let success = false;
    for (const c of candidates) {
      if (await download(c, outPath)) {
        success = true;
        break;
      }
    }
    if (success) {
      ok++;
      console.log(`Downloaded: ${filename}`);
    } else {
      fail++;
      console.log(`Failed: ${filename} -> ${url}`);
    }
  }

  console.log(`\nDone. Success: ${ok}, Failed: ${fail}`);
}

main().catch((error) => {
  console.error('Download failed:', error);
  process.exit(1);
});
