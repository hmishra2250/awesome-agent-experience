import test from 'node:test';
import assert from 'node:assert/strict';
import { fetchOk } from '../scripts/check-url.mjs';

for (const [head, get, expected] of [
  [200, null, 200],
  [403, 200, 200],
  [405, 200, 200],
  [404, 200, 200],
  [500, 200, 200],
  [404, 404, 404],
  [500, 503, 503],
  [429, null, 429],
]) {
  test(`HEAD ${head} then ${get === null ? 'no retry' : 'GET ' + get} reports ${expected}`, async () => {
    const calls = [];
    const result = await fetchOk('https://example.test/', async (url, options) => {
      calls.push(options.method);
      return new Response(null, { status: options.method === 'HEAD' ? head : get });
    });
    assert.deepEqual(calls, get === null ? ['HEAD'] : ['HEAD', 'GET']);
    assert.deepEqual(result, { ok: expected === 200, status: expected });
  });
}
