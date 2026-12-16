import assert from 'node:assert/strict';
import { test } from 'node:test';

import { countByFileAndRule, countImproved, findIncreases } from './compareRuleCounts.mjs';

const baseline = { 'old.ts': { curly: 2 } };

test('counts violations per file and rule', () => {
  const violations = [
    { file: 'a.ts', rule: 'curly' },
    { file: 'a.ts', rule: 'curly' },
    { file: 'b.ts', rule: 'curly' },
  ];

  assert.deepEqual(countByFileAndRule(violations), { 'a.ts': { curly: 2 }, 'b.ts': { curly: 1 } });
});

test('accepts old violations that are in the baseline', () => {
  assert.deepEqual(findIncreases({ 'old.ts': { curly: 2 } }, baseline), []);
});

test('reports one more violation in an old file', () => {
  assert.deepEqual(findIncreases({ 'old.ts': { curly: 3 } }, baseline), [
    { file: 'old.ts', rule: 'curly', count: 3, allowed: 2 },
  ]);
});

test('reports any violation in a new file', () => {
  assert.deepEqual(findIncreases({ 'new.ts': { curly: 1 } }, baseline), [
    { file: 'new.ts', rule: 'curly', count: 1, allowed: 0 },
  ]);
});

test('counts fixed violations as improved, deleted files included', () => {
  assert.equal(countImproved({ 'old.ts': { curly: 1 } }, baseline), 1);
  assert.equal(countImproved({}, baseline), 1);
});
