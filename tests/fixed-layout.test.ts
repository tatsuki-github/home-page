import { test } from 'node:test';
import assert from 'node:assert/strict';
import layouts from '../src/data/fixed-layouts.json';
import { renderFixedPage } from '../src/lib/fixed-layout';

const base = (layouts as Record<string, { blocks: any[] }>).contact.blocks;
const added = (text: string) => ({ _type: 'block', _key: 'new_' + text, style: 'normal', children: [{ _type: 'span', text }], markDefs: [] });
const render = (content: any[]) => renderFixedPage('contact', { content } as any)!;

test('a block inserted at the top stays above the first layout block', () => {
  const html = render([added('TOP'), ...base]);
  assert.ok(html.indexOf('TOP') < html.indexOf('<h1'));
});
test('a block inserted in the middle stays in the middle', () => {
  const text = (block: any) => block.children?.map((c: any) => c.text).join('') as string;
  const html = render([base[0], base[1], added('MID'), ...base.slice(2)]);
  assert.ok(html.indexOf(text(base[1])) < html.indexOf('MID'));
  assert.ok(html.indexOf('MID') < html.indexOf(text(base[2])));
});
test('a block inserted at the end stays at the end', () => {
  const html = render([...base, added('END')]);
  assert.ok(html.indexOf('END') > html.indexOf('<h1'));
  assert.ok(html.indexOf('END') < html.lastIndexOf('</main>'));
});
