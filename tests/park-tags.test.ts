import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderToStaticMarkup } from 'react-dom/server';
import type { PostMetadata } from '../src/original/types/post';
import {
  extractParkAreas,
  extractParkMunicipalityTags,
  getMunicipalityArea,
  matchesParkArea,
  matchesParkMunicipality,
  normalizeMunicipalityTag,
} from '../src/original/lib/park-tags';
import RunspotParkPage from '../src/original/pages/runspot-park';

function makePost(overrides: Partial<PostMetadata> = {}): PostMetadata {
  return {
    slug: 'sample-park',
    title: 'サンプル公園',
    date: '2026-01-01T00:00:00.000Z',
    category: 'training',
    published: true,
    tags: [],
    ...overrides,
  };
}

test('extractParkMunicipalityTags returns only municipalities with published training posts', () => {
  const posts: PostMetadata[] = [
    makePost({ slug: 'p1', tags: ['福岡市', '福岡市南区', '練習場所'] }),
    makePost({ slug: 'p2', tags: ['太宰府市', '大濠公園'] }),
    makePost({ slug: 'p3', tags: ['春日市', '小郡市'] }),
    makePost({ slug: 'p4', tags: ['久留米市'] }),
    // 非公開・他カテゴリは除外される
    makePost({ slug: 'draft-munakata', published: false, tags: ['宗像市'] }),
    makePost({ slug: 'article-chikugo', category: 'article', tags: ['筑後市'] }),
    makePost({ slug: 'stadium-kitakyushu', category: 'stadium', tags: ['北九州市'] }),
  ];

  assert.deepEqual(extractParkMunicipalityTags(posts), [
    '福岡市',
    '久留米市',
    '小郡市',
    '春日市',
    '太宰府市',
  ]);
});

test('extractParkAreas and area filtering follow the spreadsheet 4-area mapping', () => {
  const posts: PostMetadata[] = [
    makePost({ slug: 'ohori', tags: ['福岡市中央区'] }),
    makePost({ slug: 'kasuga', tags: ['春日市'] }),
    makePost({ slug: 'kurume', tags: ['久留米市'] }),
    makePost({ slug: 'iizuka', tags: ['飯塚市'] }),
    // 北九州は非公開のみなのでエリア一覧に出ない
    makePost({ slug: 'kitakyushu-draft', published: false, tags: ['北九州市小倉北区'] }),
  ];

  assert.equal(getMunicipalityArea('福岡市南区'), '福岡');
  assert.equal(getMunicipalityArea('北九州市八幡東区'), '北九州');
  assert.equal(getMunicipalityArea('大刀洗町'), '筑後');
  assert.equal(getMunicipalityArea('飯塚市'), '筑豊');

  assert.deepEqual(extractParkAreas(posts), ['福岡', '筑後', '筑豊']);
  assert.deepEqual(extractParkMunicipalityTags(posts, '福岡'), ['福岡市', '春日市']);
  assert.deepEqual(extractParkMunicipalityTags(posts, '筑後'), ['久留米市']);
  assert.equal(matchesParkArea(posts[0], '福岡'), true);
  assert.equal(matchesParkArea(posts[0], '筑後'), false);
});

test('normalizeMunicipalityTag maps designated-city wards to parent city and ignores non-municipality tags', () => {
  assert.equal(normalizeMunicipalityTag('福岡市'), '福岡市');
  assert.equal(normalizeMunicipalityTag('福岡市南区'), '福岡市');
  assert.equal(normalizeMunicipalityTag('北九州市小倉北区'), '北九州市');
  assert.equal(normalizeMunicipalityTag('志免町'), '志免町');
  assert.equal(normalizeMunicipalityTag('東峰村'), '東峰村');
  assert.equal(normalizeMunicipalityTag('大濠公園'), null);
  assert.equal(normalizeMunicipalityTag('中央区'), null);
  assert.equal(normalizeMunicipalityTag('糟屋郡'), null);
  assert.equal(normalizeMunicipalityTag('市町村'), null);
});

test('matchesParkMunicipality matches direct tags and designated-city ward tags', () => {
  const fukuokaBoth = makePost({ tags: ['福岡市', '福岡市南区'] });
  const fukuokaWardOnly = makePost({ tags: ['福岡市中央区'] });
  const kasuga = makePost({ tags: ['春日市'] });

  assert.equal(matchesParkMunicipality(fukuokaBoth, '福岡市'), true);
  assert.equal(matchesParkMunicipality(fukuokaWardOnly, '福岡市'), true);
  assert.equal(matchesParkMunicipality(kasuga, '福岡市'), false);
  assert.equal(matchesParkMunicipality(kasuga, '春日市'), true);
});

test('RunspotParkPage renders buttons only for areas and municipalities with published training posts', () => {
  const posts: PostMetadata[] = [
    makePost({ slug: 'ohori', title: '大濠公園', tags: ['福岡市', '福岡市中央区'] }),
    makePost({ slug: 'kasuga', title: '春日公園', tags: ['春日市'] }),
    makePost({ slug: 'kurume', title: '久留米総合スポーツセンター', tags: ['久留米市'] }),
    makePost({ slug: 'munakata-draft', title: '宗像の公園', published: false, tags: ['宗像市'] }),
    makePost({ slug: 'itoshima-article', title: '糸島の記事', category: 'article', tags: ['糸島市'] }),
  ];

  const html = renderToStaticMarkup(
    RunspotParkPage({ allPosts: posts, searchParams: {} }),
  );

  assert.match(html, />エリア</);
  assert.match(html, />福岡</);
  assert.match(html, />筑後</);
  assert.doesNotMatch(html, />北九州</);
  assert.doesNotMatch(html, />筑豊</);
  assert.match(html, />福岡市</);
  assert.match(html, />春日市</);
  assert.match(html, />久留米市</);
  assert.doesNotMatch(html, />福岡市中央区</);
  assert.doesNotMatch(html, />宗像市</);
  assert.doesNotMatch(html, />糸島市</);
});

test('RunspotParkPage filters both municipality buttons and posts when area is selected', () => {
  const posts: PostMetadata[] = [
    makePost({ slug: 'ohori', title: '大濠公園', tags: ['福岡市', '福岡市中央区'] }),
    makePost({ slug: 'kasuga', title: '春日公園', tags: ['春日市'] }),
    makePost({ slug: 'kurume', title: '久留米の公園', tags: ['久留米市'] }),
  ];

  const html = renderToStaticMarkup(
    RunspotParkPage({ allPosts: posts, searchParams: { area: '福岡' } }),
  );

  assert.match(html, />福岡</);
  assert.match(html, />筑後</);
  assert.match(html, />福岡市</);
  assert.match(html, />春日市</);
  assert.doesNotMatch(html, />久留米市</);
  assert.match(html, />2 件</);
});

test('RunspotParkPage keeps all available municipality buttons visible when a tag is active', () => {
  const posts: PostMetadata[] = [
    makePost({ slug: 'ohori', title: '大濠公園', tags: ['福岡市', '福岡市中央区'] }),
    makePost({ slug: 'kasuga', title: '春日公園', tags: ['春日市'] }),
  ];

  const html = renderToStaticMarkup(
    RunspotParkPage({ allPosts: posts, searchParams: { area: '福岡', tag: '春日市' } }),
  );

  assert.match(html, />福岡市</);
  assert.match(html, />春日市</);
  assert.match(html, />1 件</);
});
