import type { PostMetadata } from '@original/types/post';

/**
 * 福岡県内60市町村（表示順の基準リスト）
 */
export const FUKUOKA_MUNICIPALITIES = [
  '福岡市',
  '北九州市',
  '久留米市',
  '大牟田市',
  '直方市',
  '飯塚市',
  '田川市',
  '柳川市',
  '八女市',
  '筑後市',
  '大川市',
  '行橋市',
  '豊前市',
  '中間市',
  '小郡市',
  '筑紫野市',
  '春日市',
  '大野城市',
  '宗像市',
  '太宰府市',
  '古賀市',
  '福津市',
  'うきは市',
  '宮若市',
  '嘉麻市',
  '朝倉市',
  'みやま市',
  '糸島市',
  '那珂川市',
  '宇美町',
  '篠栗町',
  '志免町',
  '須恵町',
  '新宮町',
  '久山町',
  '粕屋町',
  '芦屋町',
  '水巻町',
  '岡垣町',
  '遠賀町',
  '小竹町',
  '鞍手町',
  '桂川町',
  '筑前町',
  '東峰村',
  '大刀洗町',
  '大木町',
  '広川町',
  '香春町',
  '添田町',
  '糸田町',
  '川崎町',
  '大任町',
  '赤村',
  '福智町',
  '苅田町',
  'みやこ町',
  '吉富町',
  '上毛町',
  '築上町',
] as const;

export const FUKUOKA_AREAS = ['福岡', '北九州', '筑後', '筑豊'] as const;
export type FukuokaArea = (typeof FUKUOKA_AREAS)[number];

/**
 * スプレッドシート「ランスポット一覧」に基づく4エリア別市町村区分
 */
export const AREA_MUNICIPALITIES: Record<FukuokaArea, readonly string[]> = {
  福岡: [
    '福岡市',
    '糸島市',
    '那珂川市',
    '春日市',
    '大野城市',
    '筑紫野市',
    '太宰府市',
    '古賀市',
    '福津市',
    '宗像市',
    '宇美町',
    '篠栗町',
    '志免町',
    '須恵町',
    '新宮町',
    '久山町',
    '粕屋町',
  ],
  北九州: [
    '北九州市',
    '行橋市',
    '中間市',
    '豊前市',
    '芦屋町',
    '水巻町',
    '岡垣町',
    '遠賀町',
    '苅田町',
    'みやこ町',
    '吉富町',
    '上毛町',
    '築上町',
  ],
  筑後: [
    '久留米市',
    '大牟田市',
    '小郡市',
    'うきは市',
    '朝倉市',
    '柳川市',
    '八女市',
    '筑後市',
    '大川市',
    'みやま市',
    '筑前町',
    '東峰村',
    '大刀洗町',
    '大木町',
    '広川町',
  ],
  筑豊: [
    '直方市',
    '飯塚市',
    '田川市',
    '宮若市',
    '嘉麻市',
    '小竹町',
    '鞍手町',
    '桂川町',
    '香春町',
    '添田町',
    '糸田町',
    '川崎町',
    '大任町',
    '赤村',
    '福智町',
  ],
};

const MUNICIPALITY_TO_AREA = new Map<string, FukuokaArea>(
  FUKUOKA_AREAS.flatMap((area) =>
    AREA_MUNICIPALITIES[area].map((municipality) => [municipality, area] as const)
  )
);

const FUKUOKA_AREA_SET = new Set<string>(FUKUOKA_AREAS);
const FUKUOKA_MUNICIPALITY_SET = new Set<string>(FUKUOKA_MUNICIPALITIES);
const DESIGNATED_CITY_WARD_RE = /^(福岡市|北九州市)(.+)区$/;
const MUNICIPALITY_SUFFIX_RE = /^.+[市町村]$/;

export function isPublishedParkPost(post: PostMetadata): boolean {
  return post.category === 'training' && post.published !== false;
}

export function normalizeMunicipalityTag(rawTag: string): string | null {
  const tag = rawTag.trim();
  if (!tag || tag === '市町村') return null;

  const wardMatch = tag.match(DESIGNATED_CITY_WARD_RE);
  if (wardMatch) {
    return wardMatch[1];
  }

  if (FUKUOKA_MUNICIPALITY_SET.has(tag)) {
    return tag;
  }

  if (MUNICIPALITY_SUFFIX_RE.test(tag)) {
    return tag;
  }

  return null;
}

export function getMunicipalityArea(rawTag: string): FukuokaArea | null {
  const normalized = normalizeMunicipalityTag(rawTag) ?? rawTag.trim();
  return MUNICIPALITY_TO_AREA.get(normalized) ?? null;
}

export function isValidFukuokaArea(area: string): area is FukuokaArea {
  return FUKUOKA_AREA_SET.has(area);
}

export function extractParkAreas(posts: readonly PostMetadata[]): FukuokaArea[] {
  const present = new Set<FukuokaArea>();

  for (const post of posts) {
    if (!isPublishedParkPost(post)) continue;
    for (const rawTag of post.tags ?? []) {
      const area = getMunicipalityArea(rawTag);
      if (area) {
        present.add(area);
      }
    }
  }

  return FUKUOKA_AREAS.filter((area) => present.has(area));
}

export function extractParkMunicipalityTags(
  posts: readonly PostMetadata[],
  areaFilter?: string
): string[] {
  const validArea = areaFilter && isValidFukuokaArea(areaFilter) ? areaFilter : null;
  const present = new Set<string>();

  for (const post of posts) {
    if (!isPublishedParkPost(post)) continue;
    for (const rawTag of post.tags ?? []) {
      const municipality = normalizeMunicipalityTag(rawTag);
      if (!municipality) continue;
      if (validArea && getMunicipalityArea(municipality) !== validArea) continue;
      present.add(municipality);
    }
  }

  const ordered: string[] = [];
  for (const municipality of FUKUOKA_MUNICIPALITIES) {
    if (present.delete(municipality)) {
      ordered.push(municipality);
    }
  }

  if (present.size > 0) {
    const remaining = [...present].sort((a, b) => a.localeCompare(b, 'ja'));
    ordered.push(...remaining);
  }

  return ordered;
}

export function matchesParkArea(post: PostMetadata, targetArea: string): boolean {
  if (!isValidFukuokaArea(targetArea)) return false;
  const tags = post.tags ?? [];
  return tags.some((rawTag) => getMunicipalityArea(rawTag) === targetArea);
}

export function matchesParkMunicipality(post: PostMetadata, targetTag: string): boolean {
  const tags = post.tags ?? [];
  if (tags.includes(targetTag)) return true;

  if (targetTag === '福岡市' || targetTag === '北九州市') {
    return tags.some((rawTag) => normalizeMunicipalityTag(rawTag) === targetTag);
  }

  return false;
}
