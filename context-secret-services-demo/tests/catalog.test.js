import test from 'node:test';
import assert from 'node:assert/strict';
import {CATALOG} from '../src/cases/catalog.js';

// The server checks each solve against these counts, so they must match every case's own story.
test('catalog clue counts match each case story', async () => {
  for (const c of CATALOG) {
    const story = (await import(`../src/cases/${c.id}/story.js`)).default;
    assert.equal(c.clues, story.clues.length, `${c.id} clues`);
    assert.equal(c.required, story.requiredClues.length, `${c.id} required clues`);
  }
});
