import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as C from '../src/lib/changes.ts';

const list = JSON.parse(fs.readFileSync(new URL('../src/data/pages.json', import.meta.url), 'utf8'));
const pages = list.pages;
const p = pages.find((x) => x.id === '/analytics/');

test('the list: unique ids, no client numbers, ad data or Figma decisions', () => {
  assert.equal(new Set(pages.map((x) => x.id)).size, pages.length);
  assert.doesNotMatch(JSON.stringify(list), /impression|google ads|highest-spend|linking website|\d+K /i);
  assert.doesNotMatch(JSON.stringify(list), /figma/i);
  for (const x of pages) assert.ok(x.decision && x.outcome && x.source && x.title, x.id);
});
test('an edit shows as a change, and going back to the first value removes it', () => {
  let s = C.setField(C.emptyStore(), p, 'decision', 'Redirect');
  const row = C.merge(pages, s).find((r) => r.id === p.id);
  assert.equal(row.decision, 'Redirect');
  assert.deepEqual(row.changed, ['decision']);
  s = C.setField(s, p, 'decision', p.decision);
  assert.deepEqual(s.edits, {});
});
test('several edits to one page keep the first value as "from"', () => {
  let s = C.setField(C.emptyStore(), p, 'outcome', 'One');
  s = C.setField(s, p, 'outcome', 'Two');
  assert.deepEqual(s.edits[p.id].outcome, { from: p.outcome, to: 'Two' });
});
test('copied text reads back the same, also after an email program wraps it', () => {
  let s = C.setField({ ...C.emptyStore(), name: 'Sam' }, p, 'note', 'Line one\nLine "two" — done');
  s = C.setField(s, p, 'hidden', true);
  s.added.push({ ...p, id: 'added:1', url: '/extra/', title: 'Extra' });
  const text = C.toText(pages, s, list.version, '3 Dec 2026');
  assert.match(text, /2 pages changed by Sam/);
  const back = C.fromText(text);
  assert.deepEqual(back.edits, s.edits);
  assert.deepEqual(back.added, s.added);
  const wrapped = `> Hi\n${text.replace(/(.{70}\S*) /g, '$1\n')}\n\nSent from my phone`;
  assert.deepEqual(C.fromText(wrapped).edits, s.edits);
});
test('apply changes the list, adds new pages and reports conflicts', () => {
  const s = C.setField(C.emptyStore(), p, 'decision', 'Delete');
  s.added.push({ ...p, id: 'added:1', url: '/extra/', title: 'Extra' });
  const r = C.apply(pages, s);
  assert.equal(r.pages.find((x) => x.id === p.id).decision, 'Delete');
  assert.equal(r.pages.length, pages.length + 1);
  assert.equal(r.conflicts.length, 0);
  const moved = pages.map((x) => (x.id === p.id ? { ...x, decision: 'Redirect' } : x));
  const c = C.apply(moved, s);
  assert.equal(c.conflicts.length, 1);
  assert.equal(c.pages.find((x) => x.id === p.id).decision, 'Redirect');
  assert.equal(C.apply(r.pages, { edits: s.edits, added: [] }).done.length, 0);
});
test('when the list takes an edit over, it is no longer a change', () => {
  const s = C.setField(C.emptyStore(), p, 'decision', 'Delete');
  const updated = C.apply(pages, s).pages;
  assert.deepEqual(C.prune(s, updated).edits, {});
  assert.deepEqual(C.prune(s, pages).edits, s.edits);
});
test('broken saved data starts empty instead of crashing', () => {
  for (const t of [null, '', '{', '[]', '{"v":2}', '{"v":1,"edits":null,"added":[]}']) assert.deepEqual(C.readStore(t), C.emptyStore());
  assert.throws(() => C.fromText('hello'), /No changes found/);
});
