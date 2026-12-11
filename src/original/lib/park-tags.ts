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

export function extractParkMunicipalityTags(posts: readonly PostMetadata[]): string[] {
  const present = new Set<string>();

  for (const post of posts) {
    if (!isPublishedParkPost(post)) continue;
    for (const rawTag of post.tags ?? []) {
      const municipality = normalizeMunicipalityTag(rawTag);
      if (municipality) {
        present.add(municipality);
      }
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

export function matchesParkMunicipality(post: PostMetadata, targetTag: string): boolean {
  const tags = post.tags ?? [];
  if (tags.includes(targetTag)) return true;

  if (targetTag === '福岡市' || targetTag === '北九州市') {
    return tags.some((rawTag) => normalizeMunicipalityTag(rawTag) === targetTag);
  }

  return false;
}
