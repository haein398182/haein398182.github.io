import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';

const root = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', root), 'utf8');
const URL_FORM = /^https:\/\/drive\.usercontent\.google\.com\/download\?export=download&amp;confirm=t&amp;id=[\w-]{33}$/;

test('every program has a plain download link', () => {
  const links = [...html.matchAll(/<a class="download" href="([^"]+)"/g)].map(match => match[1]);
  assert.equal(links.length, 6);
  assert.equal(new Set(links).size, 6);
  for (const link of links) assert.match(link, URL_FORM);
});

test('cards come in the designed order, each with a version slot', () => {
  const ids = [...html.matchAll(/<article class="card[^"]*" id="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(ids, ['hi', 'hi-pdf', 'hi-file', 'hi-view', 'lisp']);
  assert.equal([...html.matchAll(/data-version-id="[\w-]{33}" data-kind="latest"/g)].length, 4);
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
  assert.equal(images.length, 5);
  for (const image of images) {
    assert.match(image, / alt="/);
    assert.ok(existsSync(new URL(/ src="([^"]+)"/.exec(image)[1], root)), image);
  }
});

test('the LISP card and guide tell what differs from the installed programs', () => {
  assert.ok(html.includes('원본 파일에 바로 저장'), 'XXB overwrites the drawings');
  assert.ok(html.includes('CAD 리습은 회사 밖에서는 알림이 오지 않으니'), 'no update notice outside the office');
  assert.ok(html.includes('CAD 리습은 위 카드의 안내대로'), 'the LISP is not an installer');
});

test('HI VIEW editing is described as photo editing only', () => {
  assert.ok(html.includes('<li>사진 회전·자르기·크기 변경</li>'));
});

test('card copy uses the wording the owner asked for', () => {
  for (const text of ['Revit 애드인', '리비전 클라우드와 글 상자로 검토 표시', '리비전 클라우드를 표로 정리',
    'Windows 탐색기보다 편하게 탐색', '연결이 잠깐 끊겨도 끊긴 곳부터 이어지는 복사', '다양한 형식']) assert.ok(html.includes(text), text);
  for (const text of ['구름 마크', '아이폰', '애드온']) assert.ok(!html.includes(text), text);
});

test('HI FILE covers the archive features and the discontinued HI ZIP is gone', () => {
  assert.ok(html.includes('<li>ZIP, 7z 등으로 압축하고 풀기</li>'));
  assert.ok(!html.includes('HI ZIP'));
});
