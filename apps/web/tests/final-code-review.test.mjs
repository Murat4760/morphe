import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const itemPath = (id, file) => new URL(`../library/items/${id}/${file}`, import.meta.url);
const readItem = (id, file) => readFileSync(itemPath(id, file), 'utf8');

test('image comparison demo input is controlled locally', () => {
  const component = readItem('ui-01-005', 'component.tsx');
  const demo = readItem('ui-01-005', 'demo.tsx');
  assert.match(component, /demoPosition\?: number \| null/);
  assert.match(demo, /demoPosition=\{demoPosition\}/);
  assert.equal(demo.includes('dispatchEvent'), false);
  assert.equal(demo.includes('new MouseEvent'), false);
});

test('stay picker demo rests without a synthetic keyboard or click tour', () => {
  const demo = readItem('ui-03-008', 'demo.tsx');
  assert.equal(demo.includes('dispatchEvent'), false);
  assert.equal(demo.includes('new KeyboardEvent'), false);
  assert.equal(demo.includes('.click()'), false);
});

test('client directive additions are recorded in item changes', () => {
  for (const id of ['ui-10-005', 'ui-11-018']) {
    const item = JSON.parse(readItem(id, 'item.json'));
    assert.ok(
      item.changes.some((change) => change.includes('use client')),
      `${id} does not record the client directive addition`,
    );
  }
});
