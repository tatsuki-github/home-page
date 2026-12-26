import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSpotPostUrl,
  collectRunspotMapCandidates,
  countRunspotSpotsByCategory,
  extractSpotAddress,
  filterRunspotSpots,
  isRunspotMapCategory,
  normalizeAddressForGeocode,
  parseCoordinatePair,
  type RunspotMapSpot,
} from '../src/lib/runspot-map';

function makeTableBlock(rows: Array<[string, string]>) {
  return {
    _type: 'table',
    _key: 't1',
    rows: rows.map(([header, value], idx) => ({
      _type: 'tableRow',
      _key: `r${idx}`,
      cells: [
        {
          _type: 'tableCell',
          _key: `c${idx}-0`,
          isHeader: true,
          content: [{ _type: 'span', _key: `s${idx}-0`, text: header }],
        },
        {
          _type: 'tableCell',
          _key: `c${idx}-1`,
          content: [{ _type: 'span', _key: `s${idx}-1`, text: value }],
        },
      ],
    })),
  };
}

function makeTextBlock(text: string, style = 'normal') {
  return {
    _type: 'block',
    _key: 'b1',
    style,
    children: [{ _type: 'span', _key: 's1', text }],
  };
}

test('isRunspotMapCategory accepts training and stadium only', () => {
  assert.equal(isRunspotMapCategory('training'), true);
  assert.equal(isRunspotMapCategory('stadium'), true);
  assert.equal(isRunspotMapCategory('article'), false);
  assert.equal(isRunspotMapCategory('race'), false);
  assert.equal(isRunspotMapCategory(''), false);
});

test('parseCoordinatePair validates numeric coordinates and rejects invalid or zero pairs', () => {
  assert.deepEqual(parseCoordinatePair(33.5861, 130.3764), { lat: 33.5861, lng: 130.3764 });
  assert.deepEqual(parseCoordinatePair('33.5861', '130.3764'), { lat: 33.5861, lng: 130.3764 });
  assert.equal(parseCoordinatePair(0, 0), null);
  assert.equal(parseCoordinatePair(91, 130), null);
  assert.equal(parseCoordinatePair(33.5, 181), null);
  assert.equal(parseCoordinatePair(Number.NaN, 130), null);
  assert.equal(parseCoordinatePair(undefined, 130.4), null);
  assert.equal(parseCoordinatePair('', '130.4'), null);
});

test('extractSpotAddress prioritizes the address row inside the スポット情報 table', () => {
  const blocks = [
    makeTextBlock('導入テキスト', 'normal'),
    makeTableBlock([
      ['住所', '関係ない表のダミー住所'],
    ]),
    makeTextBlock('スポット情報', 'h2'),
    makeTableBlock([
      ['施設名', '大濠公園'],
      ['住所', '福岡県福岡市中央区大濠公園1-2'],
      ['駐車場', 'あり（有料）'],
    ]),
  ];

  assert.equal(extractSpotAddress(blocks), '福岡県福岡市中央区大濠公園1-2');
});

test('extractSpotAddress supports tables without a heading and 所在地 label', () => {
  const blocks = [
    makeTableBlock([
      ['項目', '内容'],
      ['所在地', '〒812-0852 福岡市博多区東平尾公園2-1-2'],
      ['トラック', '400m 9レーン'],
    ]),
  ];

  assert.equal(extractSpotAddress(blocks), '〒812-0852 福岡市博多区東平尾公園2-1-2');
});

test('extractSpotAddress supports nested block arrays inside table cells and markdown pipe tables', () => {
  const nestedTable = [
    {
      _type: 'table',
      rows: [
        {
          cells: [
            { children: [{ _type: 'span', text: '住所' }] },
            { blocks: [makeTextBlock('福岡市西区愛宕浜3-1')] },
          ],
        },
      ],
    },
  ];
  assert.equal(extractSpotAddress(nestedTable), '福岡市西区愛宕浜3-1');

  const markdownTable = [
    makeTextBlock('スポット情報', 'h3'),
    makeTextBlock('| 項目 | 内容 |\n| --- | --- |\n| 住所 | 福岡県春日市原町3-1-4 |'),
  ];
  assert.equal(extractSpotAddress(markdownTable), '福岡県春日市原町3-1-4');
});

test('extractSpotAddress falls back to plain text 所在地 / 住所 lines and postal code lines', () => {
  const textLineBlocks = [
    makeTextBlock('概要', 'h4'),
    makeTextBlock('所在地：〒833-0015 福岡県筑後市津島８３１−１\nトイレ：あり'),
  ];
  assert.equal(extractSpotAddress(textLineBlocks), '〒833-0015 福岡県筑後市津島８３１−１');

  const blockquotePostal = [
    makeTextBlock('〒811-4153 　福岡市博多区東平尾公園2-1-2\nTEL 092-611-1515', 'blockquote'),
  ];
  assert.equal(extractSpotAddress(blockquotePostal), '〒811-4153 　福岡市博多区東平尾公園2-1-2');

  // 郵便番号直後にスペースがない表記（久留米総合スポーツセンター陸上競技場等の実データ）
  const compactPostal = [
    makeTextBlock('〒830-0003福岡県久留米市東櫛原町170-1\nTEL:0942-39-7371', 'blockquote'),
  ];
  assert.equal(extractSpotAddress(compactPostal), '〒830-0003福岡県久留米市東櫛原町170-1');

  // 郵便番号と住所が改行で分かれている表記（嘉穂陸上競技場等の実データ）
  const multilinePostal = [
    makeTextBlock('〒 820-0306\n嘉麻市上西郷1482番地1\nTEL 0948-57-4850', 'blockquote'),
  ];
  assert.equal(extractSpotAddress(multilinePostal), '〒 820-0306 嘉麻市上西郷1482番地1');

  // 全角数字・長音符の単一行郵便番号表記
  const fullWidthPostal = [
    makeTextBlock('〒８１０−００５１ 福岡市中央区大濠公園１−２', 'normal'),
  ];
  assert.equal(extractSpotAddress(fullWidthPostal), '〒８１０−００５１ 福岡市中央区大濠公園１−２');
  assert.deepEqual(normalizeAddressForGeocode(extractSpotAddress(fullWidthPostal)), {
    displayAddress: '〒810-0051 福岡市中央区大濠公園1-2',
    geocodeQuery: '福岡県福岡市中央区大濠公園1-2',
  });
});

test('extractSpotAddress ignores placeholder values in address cells', () => {
  const placeholderTable = [
    makeTextBlock('スポット情報', 'h2'),
    makeTableBlock([
      ['住所', '未定'],
    ]),
  ];
  assert.equal(extractSpotAddress(placeholderTable), null);

  const dashTable = [
    makeTableBlock([
      ['住所', '―'],
    ]),
  ];
  assert.equal(extractSpotAddress(dashTable), null);
});

test('normalizeAddressForGeocode normalizes full-width characters, strips postal codes, and prefixes 福岡県 when omitted', () => {
  assert.deepEqual(normalizeAddressForGeocode('〒833-0015 福岡県筑後市津島８３１−１'), {
    displayAddress: '〒833-0015 福岡県筑後市津島831-1',
    geocodeQuery: '福岡県筑後市津島831-1',
  });

  assert.deepEqual(normalizeAddressForGeocode('粕屋町駕与丁3丁目2-1'), {
    displayAddress: '粕屋町駕与丁3丁目2-1',
    geocodeQuery: '福岡県粕屋町駕与丁3丁目2-1',
  });

  // 県外住所には福岡県を重複補完しない
  assert.deepEqual(normalizeAddressForGeocode('佐賀県鳥栖市宿町1118'), {
    displayAddress: '佐賀県鳥栖市宿町1118',
    geocodeQuery: '佐賀県鳥栖市宿町1118',
  });

  // カタカナ長音符「ー」を壊さず、数字間の「ー」のみ番地ハイフン化する
  assert.deepEqual(normalizeAddressForGeocode('北九州市若松区グリーンパーク1ー2'), {
    displayAddress: '北九州市若松区グリーンパーク1-2',
    geocodeQuery: '福岡県北九州市若松区グリーンパーク1-2',
  });

  // 日本語連絡先（電話・営業時間・☎）および番地直結 TEL: を除去し、HOTEL 等は誤爆しない
  assert.deepEqual(normalizeAddressForGeocode('福岡市中央区大濠公園1-2 電話：092-741-2004'), {
    displayAddress: '福岡市中央区大濠公園1-2',
    geocodeQuery: '福岡県福岡市中央区大濠公園1-2',
  });
  assert.deepEqual(normalizeAddressForGeocode('福岡市早良区シーサイドももち1-1 営業時間：9:00-17:00'), {
    displayAddress: '福岡市早良区シーサイドももち1-1',
    geocodeQuery: '福岡県福岡市早良区シーサイドももち1-1',
  });
  assert.deepEqual(normalizeAddressForGeocode('嘉麻市上西郷1482番地1TEL:0948-57-4850(嘉穂総合体育館)'), {
    displayAddress: '嘉麻市上西郷1482番地1',
    geocodeQuery: '福岡県嘉麻市上西郷1482番地1',
  });
  assert.deepEqual(normalizeAddressForGeocode('福岡市中央区天神1-1 HOTEL福岡前'), {
    displayAddress: '福岡市中央区天神1-1 HOTEL福岡前',
    geocodeQuery: '福岡県福岡市中央区天神1-1 HOTEL福岡前',
  });

  // 郵便番号単独行＋改行後住所を結合して正規化する
  assert.deepEqual(normalizeAddressForGeocode('〒810-0051\n福岡県福岡市中央区大濠公園1-2'), {
    displayAddress: '〒810-0051 福岡県福岡市中央区大濠公園1-2',
    geocodeQuery: '福岡県福岡市中央区大濠公園1-2',
  });

  // 「県道」など都道府県でない「県」に誤一致せず福岡県を補完する
  assert.deepEqual(normalizeAddressForGeocode('福岡市県道31号線沿い1-1'), {
    displayAddress: '福岡市県道31号線沿い1-1',
    geocodeQuery: '福岡県福岡市県道31号線沿い1-1',
  });

  assert.equal(normalizeAddressForGeocode('   '), null);
  assert.equal(normalizeAddressForGeocode('調査中'), null);
});

test('collectRunspotMapCandidates extracts published training/stadium posts including info-only posts without thumbnails', () => {
  const posts = [
    {
      id: 'ohori-park',
      data: {
        id: 'u1',
        title: '大濠公園',
        content: [
          makeTextBlock('スポット情報', 'h2'),
          makeTableBlock([['住所', '福岡市中央区大濠公園1-2']]),
        ],
        latitude: 33.5861,
        longitude: 130.3764,
        terms: { category: [{ id: 'c1', slug: 'training', label: '公園・練習場所' }] },
      },
    },
    {
      // 情報のみの記事（サムネイルなし・概要なし・表のみ）
      id: 'info-only-stadium',
      data: {
        id: 'u2',
        title: '小郡運動公園 陸上競技場',
        content: [makeTableBlock([['住所', '福岡県小郡市大保444']])],
        terms: { category: [{ id: 'c2', slug: 'stadium', label: '陸上競技場' }] },
      },
    },
    {
      // ブログ記事は除外
      id: 'blog-post',
      data: {
        id: 'u3',
        title: 'マラソン大会レポート',
        content: [makeTableBlock([['住所', '福岡市中央区天神1-1']])],
        terms: { category: [{ id: 'c3', slug: 'article', label: 'ブログ' }] },
      },
    },
    {
      // 座標も住所もない記事は除外
      id: 'no-location-park',
      data: {
        id: 'u4',
        title: '住所未登録の公園',
        content: [makeTextBlock('準備中です')],
        terms: { category: [{ id: 'c1', slug: 'training', label: '公園・練習場所' }] },
      },
    },
    {
      // 複数カテゴリ付与でも対象カテゴリを含めば抽出される
      id: 'multi-cat-park',
      data: {
        id: 'u5',
        title: '春日公園',
        content: [makeTableBlock([['住所', '福岡県春日市原町3-1-4']])],
        terms: {
          category: [
            { id: 'c3', slug: 'article', label: 'ブログ' },
            { id: 'c1', slug: 'training', label: '公園・練習場所' },
          ],
        },
      },
    },
  ];

  const candidates = collectRunspotMapCandidates(posts);
  assert.equal(candidates.length, 3);
  assert.equal(candidates[0].slug, 'ohori-park');
  assert.equal(candidates[0].category, 'training');
  assert.deepEqual(candidates[0].explicitCoords, { lat: 33.5861, lng: 130.3764 });
  assert.equal(candidates[0].address, '福岡市中央区大濠公園1-2');

  assert.equal(candidates[1].slug, 'info-only-stadium');
  assert.equal(candidates[1].category, 'stadium');
  assert.equal(candidates[1].explicitCoords, null);
  assert.equal(candidates[1].geocodeQuery, '福岡県小郡市大保444');
  assert.equal(candidates[1].thumbnail, undefined);

  assert.equal(candidates[2].slug, 'multi-cat-park');
  assert.equal(candidates[2].category, 'training');
});

test('filterRunspotSpots and countRunspotSpotsByCategory filter non-destructively and count accurately', () => {
  const spots: readonly RunspotMapSpot[] = [
    {
      slug: 'ohori',
      title: '大濠公園',
      href: '/posts/ohori',
      category: 'training',
      categoryLabel: '公園・練習場所',
      lat: 33.5861,
      lng: 130.3764,
      address: '福岡市中央区大濠公園1-2',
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
      address: '福岡市博多区東平尾公園2-1-2',
      coordinateSource: 'geocoded',
    },
    {
      slug: 'minami',
      title: '南公園',
      href: '/posts/minami',
      category: 'training',
      categoryLabel: '公園・練習場所',
      lat: 33.5733,
      lng: 130.3914,
      address: '福岡市中央区南公園1',
      coordinateSource: 'geocoded',
    },
  ];

  assert.equal(filterRunspotSpots(spots, 'all').length, 3);
  assert.deepEqual(
    filterRunspotSpots(spots, 'training').map((s) => s.slug),
    ['ohori', 'minami'],
  );
  assert.deepEqual(
    filterRunspotSpots(spots, 'stadium').map((s) => s.slug),
    ['hakatanomori'],
  );
  assert.deepEqual(countRunspotSpotsByCategory(spots), {
    all: 3,
    training: 2,
    stadium: 1,
  });
});

test('buildSpotPostUrl encodes Japanese slugs safely', () => {
  assert.equal(buildSpotPostUrl('大濠公園'), '/posts/%E5%A4%A7%E6%BF%A0%E5%85%AC%E5%9C%92');
  assert.equal(buildSpotPostUrl('practice-09'), '/posts/practice-09');
});
