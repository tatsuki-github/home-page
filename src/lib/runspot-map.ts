export const RUNSPOT_MAP_CATEGORIES = ['training', 'stadium'] as const;
export type RunspotMapCategory = (typeof RUNSPOT_MAP_CATEGORIES)[number];
export type RunspotCategoryFilter = 'all' | RunspotMapCategory;
export type RunspotCoordinateSource = 'explicit' | 'geocoded';

export const RUNSPOT_CATEGORY_LABELS: Record<RunspotMapCategory, string> = {
  training: '公園・練習場所',
  stadium: '陸上競技場',
};

export interface RunspotPostEntry {
  readonly id: string;
  readonly data: {
    readonly title: string;
    readonly content?: readonly unknown[];
    readonly latitude?: number | string | null;
    readonly longitude?: number | string | null;
    readonly featured_image?: {
      readonly src?: string;
      readonly url?: string;
      readonly meta?: { readonly storageKey?: string };
    };
    readonly terms?: {
      readonly category?: ReadonlyArray<{ readonly slug: string }>;
    };
  };
}

export interface LatLng {
  readonly lat: number;
  readonly lng: number;
}

export interface NormalizedAddress {
  readonly displayAddress: string;
  readonly geocodeQuery: string;
}

export interface RunspotMapCandidate {
  readonly slug: string;
  readonly title: string;
  readonly href: string;
  readonly category: RunspotMapCategory;
  readonly categoryLabel: string;
  readonly address: string | null;
  readonly geocodeQuery: string | null;
  readonly explicitCoords: LatLng | null;
  readonly thumbnail?: string;
}

export interface RunspotMapSpot {
  readonly slug: string;
  readonly title: string;
  readonly href: string;
  readonly category: RunspotMapCategory;
  readonly categoryLabel: string;
  readonly lat: number;
  readonly lng: number;
  readonly address: string | null;
  readonly thumbnail?: string;
  readonly coordinateSource: RunspotCoordinateSource;
}

export interface RunspotCategoryCounts {
  readonly all: number;
  readonly training: number;
  readonly stadium: number;
}

const RUNSPOT_CATEGORY_SET = new Set<string>(RUNSPOT_MAP_CATEGORIES);
const ADDRESS_LABEL_RE = /^(?:住所|所在地|住所[・/／]所在地|場所[（(]住所[）)])$/;
const SPOT_SECTION_HEADING_RE = /スポット情報|施設情報|基本情報/;
const PLACEHOLDER_VALUE_RE = /^[-ー―‐–—−・※\s]*$|^(?:未定|不明|調査中|準備中|確認中|なし|無し|記載なし|後日掲載|tbd|n\/a)$/i;
const PREFECTURE_PREFIX_RE = /^(?:北海道|青森県|岩手県|宮城県|秋田県|山形県|福島県|茨城県|栃木県|群馬県|埼玉県|千葉県|東京都|神奈川県|新潟県|富山県|石川県|福井県|山梨県|長野県|岐阜県|静岡県|愛知県|三重県|滋賀県|京都府|大阪府|兵庫県|奈良県|和歌山県|鳥取県|島根県|岡山県|広島県|山口県|徳島県|香川県|愛媛県|高知県|福岡県|佐賀県|長崎県|熊本県|大分県|宮崎県|鹿児島県|沖縄県)/;
const POSTAL_PREFIX_RE = /^〒\s*\d{3}[-‐‑–—−]?\d{4}\s*/;
const POSTAL_ONLY_LINE_RE = /^〒\s*\d{3}[-‐‑–—−]?\d{4}$/;
const TRAILING_CONTACT_RE = /\s*(?:(?<![A-Za-z])(?:TEL|URL|HP)(?=[\s:：0-9]|$)|電話|☎|📞|お問い合わせ|問合せ|問い合わせ|営業時間|開園時間)[\s\S]*$/i;
const TEXT_ADDRESS_LINE_RE = /^(?:住所|所在地)\s*[:：]\s*(.+)$/;
const POSTAL_LINE_RE = /^(〒\s*\d{3}[-‐‑–—−]?\d{4}[\s　]*\S.+)$/;
const MARKDOWN_TABLE_ROW_RE = /^\|(.+)\|$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function isRunspotMapCategory(slug: string): slug is RunspotMapCategory {
  return RUNSPOT_CATEGORY_SET.has(slug);
}

export function buildSpotPostUrl(slug: string): string {
  return `/posts/${encodeURIComponent(slug)}`;
}

function parseFiniteNumber(value: number | string | null | undefined): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

export function parseCoordinatePair(
  rawLat: number | string | null | undefined,
  rawLng: number | string | null | undefined,
): LatLng | null {
  const lat = parseFiniteNumber(rawLat);
  const lng = parseFiniteNumber(rawLng);
  if (lat === null || lng === null) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  if (lat === 0 && lng === 0) return null;
  return { lat, lng };
}

/**
 * 全角英数字・記号ハイフンを正規化する。
 * カタカナ長音符「ー」(U+30FC) は施設名・地名（例: グリーンパーク）を壊さないよう
 * 数字間に挟まれた番地用途のみハイフンへ変換する。
 */
function normalizeAddressCharacters(input: string): string {
  return input
    .replace(/[０-９Ａ-Ｚａ-ｚ]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/[−―‐‑–—]/g, '-')
    .replace(/(?<=\d)ー(?=\d)/g, '-')
    .replace(/[\u00a0\u3000]+/g, ' ');
}

function isMeaningfulAddressValue(raw: string): boolean {
  const compact = normalizeAddressCharacters(raw).trim();
  if (!compact || PLACEHOLDER_VALUE_RE.test(compact)) return false;
  return compact.length >= 2;
}

function extractInlineText(node: unknown): string {
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) {
    return node.map(extractInlineText).join('');
  }
  if (!isRecord(node)) return '';

  if (typeof node.text === 'string') {
    return node.text;
  }
  if (Array.isArray(node.children)) {
    return node.children.map(extractInlineText).join('');
  }
  if (Array.isArray(node.content)) {
    return node.content.map(extractInlineText).join('');
  }
  if (Array.isArray(node.blocks)) {
    return node.blocks.map(extractInlineText).join('\n');
  }
  return '';
}

function normalizeLabelCell(text: string): string {
  return normalizeAddressCharacters(text)
    .replace(/\s+/g, '')
    .replace(/[:：]+$/, '');
}

function extractAddressFromTableBlock(block: Record<string, unknown>): string | null {
  const rows = block.rows;
  if (!Array.isArray(rows)) return null;

  for (const row of rows) {
    if (!isRecord(row) || !Array.isArray(row.cells) || row.cells.length < 2) continue;
    const labelText = normalizeLabelCell(extractInlineText(row.cells[0]));
    if (!ADDRESS_LABEL_RE.test(labelText)) continue;

    const valueText = extractInlineText(row.cells[1]).trim();
    if (isMeaningfulAddressValue(valueText)) {
      return valueText;
    }
  }
  return null;
}

function extractAddressFromMarkdownLines(lines: readonly string[]): string | null {
  for (const line of lines) {
    const match = line.trim().match(MARKDOWN_TABLE_ROW_RE);
    if (!match) continue;
    const cells = match[1].split('|').map((cell) => cell.trim());
    if (cells.length < 2) continue;
    const label = normalizeLabelCell(cells[0]);
    if (!ADDRESS_LABEL_RE.test(label)) continue;
    if (isMeaningfulAddressValue(cells[1])) {
      return cells[1];
    }
  }
  return null;
}

function extractAddressFromPlainTextLines(lines: readonly string[]): string | null {
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim();
    if (!line) continue;
    const labeled = line.match(TEXT_ADDRESS_LINE_RE);
    if (labeled && isMeaningfulAddressValue(labeled[1])) {
      const candidate = labeled[1].trim();
      const normalized = normalizeAddressCharacters(candidate);
      if (POSTAL_ONLY_LINE_RE.test(normalized)) {
        const nextLine = lines.slice(i + 1).find((l) => l.trim().length > 0)?.trim();
        if (nextLine && isMeaningfulAddressValue(nextLine)) {
          return `${candidate} ${nextLine}`;
        }
      }
      return candidate;
    }
  }
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim();
    if (!line) continue;
    const normalized = normalizeAddressCharacters(line);
    if (POSTAL_ONLY_LINE_RE.test(normalized)) {
      const nextLine = lines.slice(i + 1).find((l) => l.trim().length > 0)?.trim();
      if (nextLine && isMeaningfulAddressValue(nextLine)) {
        return `${line} ${nextLine}`;
      }
      continue;
    }
    const postal = normalized.match(POSTAL_LINE_RE);
    if (postal && isMeaningfulAddressValue(postal[1])) {
      return line;
    }
  }
  return null;
}

function isHeadingBlock(block: Record<string, unknown>): boolean {
  const style = block.style;
  return typeof style === 'string' && /^h[1-6]$/.test(style);
}

/**
 * EmDash Portable Text の本文ブロック配列から施設の住所を抽出する。
 * 優先順位:
 * 1. 「スポット情報」系見出し配下の表（住所 / 所在地 行）
 * 2. 本文中の任意の表（住所 / 所在地 行）
 * 3. Markdown パイプテーブル行（| 住所 | ... |）
 * 4. テキスト行の「住所：」「所在地：」または郵便番号始まり行（改行分割含む）
 */
export function extractSpotAddress(content: readonly unknown[] | null | undefined): string | null {
  if (!Array.isArray(content) || content.length === 0) return null;

  let inSpotSection = false;
  let fallbackTableAddress: string | null = null;
  let spotMarkdownAddress: string | null = null;
  let fallbackMarkdownAddress: string | null = null;
  const allTextLines: string[] = [];

  for (const item of content) {
    if (!isRecord(item)) continue;
    const blockType = item._type;

    if (blockType === 'block') {
      const text = extractInlineText(item);
      if (isHeadingBlock(item)) {
        inSpotSection = SPOT_SECTION_HEADING_RE.test(text);
      }

      const lines = text.split(/\r?\n/);
      allTextLines.push(...lines);

      const mdAddr = extractAddressFromMarkdownLines(lines);
      if (mdAddr) {
        if (inSpotSection && !spotMarkdownAddress) {
          spotMarkdownAddress = mdAddr;
        } else if (!fallbackMarkdownAddress) {
          fallbackMarkdownAddress = mdAddr;
        }
      }
      continue;
    }

    if (blockType === 'table') {
      const tableAddr = extractAddressFromTableBlock(item);
      if (tableAddr) {
        if (inSpotSection) {
          return tableAddr;
        }
        if (!fallbackTableAddress) {
          fallbackTableAddress = tableAddr;
        }
      }
    }
  }

  return (
    fallbackTableAddress ??
    spotMarkdownAddress ??
    fallbackMarkdownAddress ??
    extractAddressFromPlainTextLines(allTextLines)
  );
}

export function normalizeAddressForGeocode(rawAddress: string | null | undefined): NormalizedAddress | null {
  if (!rawAddress) return null;

  const nonEmptyLines = rawAddress
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  if (nonEmptyLines.length === 0) return null;

  // 先頭行が郵便番号単独（例: "〒810-0051\n福岡県福岡市..."）の場合は 2 行目を結合
  let targetLine = nonEmptyLines[0];
  if (POSTAL_ONLY_LINE_RE.test(normalizeAddressCharacters(targetLine)) && nonEmptyLines.length > 1) {
    targetLine = `${targetLine} ${nonEmptyLines[1]}`;
  }

  const cleaned = normalizeAddressCharacters(targetLine)
    .replace(TRAILING_CONTACT_RE, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!isMeaningfulAddressValue(cleaned)) return null;

  const withoutPostal = cleaned.replace(POSTAL_PREFIX_RE, '').trim();
  if (!isMeaningfulAddressValue(withoutPostal)) return null;

  const geocodeQuery = PREFECTURE_PREFIX_RE.test(withoutPostal)
    ? withoutPostal
    : `福岡県${withoutPostal}`;

  return {
    displayAddress: cleaned,
    geocodeQuery,
  };
}

function resolvePostImageUrl(featuredImage: RunspotPostEntry['data']['featured_image']): string | undefined {
  if (!featuredImage) return undefined;
  return (
    featuredImage.src ||
    featuredImage.url ||
    (featuredImage.meta?.storageKey
      ? `/_emdash/api/media/file/${encodeURIComponent(featuredImage.meta.storageKey)}`
      : undefined)
  );
}

export function collectRunspotMapCandidates(posts: readonly RunspotPostEntry[]): RunspotMapCandidate[] {
  const candidates: RunspotMapCandidate[] = [];

  for (const post of posts) {
    const matchedCategory = post.data.terms?.category?.find((term) => isRunspotMapCategory(term.slug));
    if (!matchedCategory || !isRunspotMapCategory(matchedCategory.slug)) continue;
    const catSlug = matchedCategory.slug;

    const explicitCoords = parseCoordinatePair(post.data.latitude, post.data.longitude);
    const rawAddress = extractSpotAddress(post.data.content);
    const normalized = normalizeAddressForGeocode(rawAddress);

    if (!explicitCoords && !normalized) continue;

    candidates.push({
      slug: post.id,
      title: post.data.title,
      href: buildSpotPostUrl(post.id),
      category: catSlug,
      categoryLabel: RUNSPOT_CATEGORY_LABELS[catSlug],
      address: normalized?.displayAddress ?? null,
      geocodeQuery: normalized?.geocodeQuery ?? null,
      explicitCoords,
      thumbnail: resolvePostImageUrl(post.data.featured_image),
    });
  }

  return candidates;
}

export function filterRunspotSpots(
  spots: readonly RunspotMapSpot[],
  filter: RunspotCategoryFilter,
): RunspotMapSpot[] {
  if (filter === 'all') return [...spots];
  return spots.filter((spot) => spot.category === filter);
}

export function countRunspotSpotsByCategory(
  spots: readonly RunspotMapSpot[],
): RunspotCategoryCounts {
  let training = 0;
  let stadium = 0;
  for (const spot of spots) {
    if (spot.category === 'training') training += 1;
    else if (spot.category === 'stadium') stadium += 1;
  }
  return {
    all: spots.length,
    training,
    stadium,
  };
}
