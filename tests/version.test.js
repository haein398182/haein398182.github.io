import test from 'node:test';
import assert from 'node:assert/strict';
import {parseLatest, parseLisp, formatLabel, collectVersions} from '../version.js';

test('parseLatest reads version and size', () => {
  assert.deepEqual(parseLatest('0.4.19.0\r\n3075713'), {version: '0.4.19', bytes: 3075713});
  assert.deepEqual(parseLatest('\uFEFF0.4.0\n76019031\n84bddba5'), {version: '0.4.0', bytes: 76019031});
  assert.deepEqual(parseLatest('1.4.9.2\n'), {version: '1.4.9.2', bytes: null});
});

test('parseLatest rejects anything that is not a version file', () => {
  assert.equal(parseLatest(''), null);
  assert.equal(parseLatest('<!doctype html><html></html>'), null);
});

test('parseLisp reads the version line', () => {
  assert.deepEqual(parseLisp('x\r\n(setq xct:version "2026-12-18")\r\n'), {version: '2026-12-18', bytes: null});
  assert.equal(parseLisp('<html>sign in</html>'), null);
});

test('formatLabel', () => {
  assert.equal(formatLabel({version: '0.4.19', bytes: 3075713}), 'v0.4.19 · 2.9MB');
  assert.equal(formatLabel({version: '0.4.0', bytes: 76019031}), 'v0.4.0 · 72MB');
  assert.equal(formatLabel({version: '1.0.0', bytes: null}), 'v1.0.0');
  assert.equal(formatLabel({version: '2026-12-18', bytes: null}), '2026-12-18 버전');
});

test('collectVersions keeps the previous entry when one item fails or is unreadable', async () => {
  const replies = {b: '1.0.0\n10485760', c: '<html></html>', d: '(setq xct:version "2026-12-18")'};
  const old = {a: {version: '0.9.0', bytes: 1}, c: {version: '0.8.0', bytes: 2}, gone: {version: '0.1.0', bytes: 3}};
  const {versions, failed} = await collectVersions(
    [{id: 'a', kind: 'latest'}, {id: 'b', kind: 'latest'}, {id: 'c', kind: 'latest'}, {id: 'd', kind: 'lisp'}, {id: 'e', kind: 'latest'}],
    async id => { if (id === 'a' || id === 'e') throw new Error('down'); return replies[id]; },
    old);
  assert.deepEqual(versions, {
    a: {version: '0.9.0', bytes: 1},
    b: {version: '1.0.0', bytes: 10485760},
    c: {version: '0.8.0', bytes: 2},
    d: {version: '2026-12-18', bytes: null},
  });
  assert.deepEqual(failed, ['a', 'c', 'e']);
});
