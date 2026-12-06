import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {API_ROUTES, CLIENT_PATH, RELAY_PATH} from '../src/api-routes.js';

const src = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');

test('every route the game calls passes both request filters', () => {
  const calls = [...src('src/api.js').matchAll(/api\('(?:GET|POST)', [`'](\/api\/[a-z]+)/g)].map(m => m[1]);
  assert.ok(calls.length >= 8, 'found the api calls');
  for (const p of calls) { assert.ok(CLIENT_PATH.test(p), p + ' passes api.js'); assert.ok(RELAY_PATH.test(p), p + ' passes the relay'); }
  assert.ok(calls.includes('/api/tick'), 'the case-clock heartbeat is a call');
});

test('every filtered route exists on the server', () => {
  const server = src('devvit-server.js');
  for (const r of API_ROUTES) assert.ok(server.includes(`'/api/${r}'`), r + ' is handled by devvit-server.js');
});

test('the filters still refuse anything else', () => {
  for (const p of ['/api/admin', '/internal/menu/publish-next', '/api/solve/../x', '/api/case?x=<script>']) assert.equal(RELAY_PATH.test(p), false, p);
  assert.equal(CLIENT_PATH.test('/api/admin'), false);
});
