import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  buildInfoWindowDom,
  CATEGORY_VISUALS,
  RunspotMapSection,
} from '../src/components/runspot/RunspotMapSection';
import type { RunspotMapSpot } from '../src/lib/runspot-map';

const SAMPLE_SPOTS: readonly RunspotMapSpot[] = [
  {
    slug: 'ohori-park',
    title: '大濠公園',
    href: '/posts/ohori-park',
    category: 'training',
    categoryLabel: '公園・練習場所',
    lat: 33.5861,
    lng: 130.3764,
    address: '福岡県福岡市中央区大濠公園1-2',
    thumbnail: '/_emdash/api/media/file/ohori.webp',
    coordinateSource: 'explicit',
  },
  {
    slug: 'hakatanomori',
    title: '博多の森陸上競技場',
    href: '/posts/hakatanomori',
    category: 'stadium',
    categoryLabel: '陸上競技場',
    lat: 33.5858,
    lng: 130.4606,
    address: '福岡県福岡市博多区東平尾公園2-1-2',
    coordinateSource: 'geocoded',
  },
];

test('RunspotMapSection renders category filters, counts, and graceful fallback when API key is unset', () => {
  const html = renderToStaticMarkup(
    createElement(RunspotMapSection, {
      spots: SAMPLE_SPOTS,
      apiKey: '',
    }),
  );

  assert.match(html, /マップから探す/);
  assert.match(html, /現在マップ表示を準備中です/);
  // 内部環境変数名を公開 HTML に露出しない
  assert.doesNotMatch(html, /GOOGLE_MAPS_API_KEY/);
  // WCAG AA 維持のためアクティブ件数バッジに opacity 低下を掛けない
  assert.doesNotMatch(html, /opacity-85/);
  assert.match(html, /すべて/);
  assert.match(html, /公園・練習場所/);
  assert.match(html, /陸上競技場/);
  assert.match(html, /\(2\)/);
  assert.match(html, /\(1\)/);
  // API キー未設定でもスポット一覧から各記事へ遷移できる
  assert.match(html, /href="\/posts\/ohori-park"/);
  assert.match(html, /href="\/posts\/hakatanomori"/);
  assert.match(html, /大濠公園/);
  assert.match(html, /博多の森陸上競技場/);
});

test('RunspotMapSection filters displayed spots by initialCategory and renders empty state when none match', () => {
  const stadiumOnlyHtml = renderToStaticMarkup(
    createElement(RunspotMapSection, {
      spots: SAMPLE_SPOTS,
      apiKey: '',
      initialCategory: 'stadium',
    }),
  );

  assert.match(stadiumOnlyHtml, /博多の森陸上競技場/);
  assert.doesNotMatch(stadiumOnlyHtml, /href="\/posts\/ohori-park"/);

  const emptyCategoryHtml = renderToStaticMarkup(
    createElement(RunspotMapSection, {
      spots: [SAMPLE_SPOTS[0]],
      apiKey: '',
      initialCategory: 'stadium',
    }),
  );

  assert.match(emptyCategoryHtml, /選択中のカテゴリに該当するスポットがありません/);
  assert.match(emptyCategoryHtml, /すべて表示に戻す/);
});

test('RunspotMapSection renders empty state when no spots are registered', () => {
  const html = renderToStaticMarkup(
    createElement(RunspotMapSection, {
      spots: [],
      apiKey: 'dummy-browser-key',
    }),
  );

  assert.match(html, /マップに表示できるスポットがまだ登録されていません/);
  assert.match(html, /マップを読み込み中/);
  // クライアント HTML 文字列内に API キー自体はレンダリングしない
  assert.doesNotMatch(html, /dummy-browser-key/);
});

test('RunspotMapSection escapes malicious spot titles and addresses safely', () => {
  const xssSpot: RunspotMapSpot = {
    slug: 'xss-spot',
    title: '<script>alert("xss")</script>公園',
    href: '/posts/xss-spot',
    category: 'training',
    categoryLabel: '公園・練習場所',
    lat: 33.59,
    lng: 130.4,
    address: '<img src=x onerror=alert(1)>',
    coordinateSource: 'geocoded',
  };

  const html = renderToStaticMarkup(
    createElement(RunspotMapSection, {
      spots: [xssSpot],
      apiKey: '',
    }),
  );

  assert.doesNotMatch(html, /<script>alert/);
  assert.doesNotMatch(html, /<img src=x/);
  assert.match(html, /&lt;script&gt;alert/);
});

test('CATEGORY_VISUALS differentiates park and stadium colors distinctly', () => {
  assert.notEqual(CATEGORY_VISUALS.training.pinFill, CATEGORY_VISUALS.stadium.pinFill);
  assert.equal(CATEGORY_VISUALS.training.label, '公園・練習場所');
  assert.equal(CATEGORY_VISUALS.stadium.label, '陸上競技場');
});

interface MockNode {
  tagName: string;
  textContent: string;
  href?: string;
  src?: string;
  alt?: string;
  loading?: string;
  style: Record<string, string>;
  children: MockNode[];
  appendChild(child: MockNode): MockNode;
}

function createMockDocument(): Document {
  return {
    createElement(tagName: string): MockNode {
      const node: MockNode = {
        tagName: tagName.toLowerCase(),
        textContent: '',
        style: {},
        children: [],
        appendChild(child: MockNode) {
          this.children.push(child);
          return child;
        },
      };
      return node;
    },
  } as unknown as Document;
}

function findNodes(root: MockNode, tagName: string): MockNode[] {
  const matched: MockNode[] = [];
  if (root.tagName === tagName) matched.push(root);
  for (const child of root.children) {
    matched.push(...findNodes(child, tagName));
  }
  return matched;
}

test('buildInfoWindowDom builds safe DOM with badge, title, address, thumbnail, and article link without innerHTML', () => {
  const doc = createMockDocument();
  const root = buildInfoWindowDom(SAMPLE_SPOTS[0], doc) as unknown as MockNode;

  const imgs = findNodes(root, 'img');
  assert.equal(imgs.length, 1);
  assert.equal(imgs[0].src, '/_emdash/api/media/file/ohori.webp');
  assert.equal(imgs[0].alt, '大濠公園');

  const headings = findNodes(root, 'h3');
  assert.equal(headings[0]?.textContent, '大濠公園');

  const links = findNodes(root, 'a');
  assert.equal(links.length, 1);
  assert.equal(links[0].href, '/posts/ohori-park');
  assert.match(links[0].textContent, /記事を見る/);
});

test('buildInfoWindowDom blocks unsafe javascript: URLs in thumbnail and href', () => {
  const doc = createMockDocument();
  const unsafeSpot: RunspotMapSpot = {
    ...SAMPLE_SPOTS[0],
    href: 'javascript:alert(1)',
    thumbnail: 'javascript:alert(2)',
  };
  const root = buildInfoWindowDom(unsafeSpot, doc) as unknown as MockNode;

  assert.equal(findNodes(root, 'img').length, 0);
  assert.equal(findNodes(root, 'a').length, 0);

  // スポット一覧 JSX 側も不正な href をリンクとして描画しない
  const listHtml = renderToStaticMarkup(
    createElement(RunspotMapSection, {
      spots: [unsafeSpot],
      apiKey: '',
    }),
  );
  assert.doesNotMatch(listHtml, /javascript:/);
});
