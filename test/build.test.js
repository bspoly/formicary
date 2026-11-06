import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { build } from 'esbuild';

test('dist/formicary.js is up to date with the source', async () => {
  const out = await build({
    entryPoints: ['src/main.js'],
    bundle: true,
    format: 'iife',
    target: 'es2020',
    write: false,
    logLevel: 'silent',
  });
  const fresh = out.outputFiles[0].text.replace(/\r\n/g, '\n');
  const current = readFileSync('dist/formicary.js', 'utf8').replace(/\r\n/g, '\n');
  assert.ok(fresh === current, 'run npm run build');
});

test('the game makes no network calls and loads nothing external', () => {
  const html = readFileSync('index.html', 'utf8');
  assert.ok(!/https?:\/\//.test(html), 'no external URLs in index.html');
  const js = readFileSync('dist/formicary.js', 'utf8');
  for (const call of ['fetch(', 'XMLHttpRequest', 'WebSocket', 'sendBeacon', 'importScripts']) {
    assert.ok(!js.includes(call), `bundle uses ${call}`);
  }
});
