import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');
const URL_FORM = /^https:\/\/drive\.usercontent\.google\.com\/download\?export=download&amp;confirm=t&amp;id=[\w-]{33}$/;

test('every program has a plain download link', () => {
  const links = [...html.matchAll(/<a class="download" href="([^"]+)"/g)].map(match => match[1]);
  assert.equal(links.length, 7);
  assert.equal(new Set(links).size, 7);
  for (const link of links) assert.match(link, URL_FORM);
});

test('cards come in the designed order, each with a version slot', () => {
  const ids = [...html.matchAll(/<article class="card[^"]*" id="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(ids, ['hi', 'hi-pdf', 'hi-file', 'hi-view', 'hi-zip', 'lisp']);
  assert.equal([...html.matchAll(/data-version-id="[\w-]{33}" data-kind="latest"/g)].length, 5);
  assert.equal([...html.matchAll(/data-version-id="[\w-]{33}" data-kind="lisp"/g)].length, 1);
});

test('install guidance is on the page', () => {
  for (const text of ['Revit 2026.5 이상', '추가 정보', '스마트 앱 컨트롤', 'APPLOAD']) assert.ok(html.includes(text), text);
});

test('HI VIEW mentions the video duplicate search released in 0.5.0', () => {
  assert.ok(html.includes('중복된 사진과 동영상 찾기'));
});

test('the company-only gohome is not on the page', () => {
  assert.ok(!html.includes('gohome'));
});

test('images exist and carry alt text', () => {
  const images = [...html.matchAll(/<img [^>]+>/g)].map(match => match[0]);
  assert.equal(images.length, 6);
  for (const image of images) {
    assert.match(image, / alt="/);
    assert.ok(existsSync(new URL(/ src="([^"]+)"/.exec(image)[1], root)), image);
  }
});
