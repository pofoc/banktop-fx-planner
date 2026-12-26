import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { calculate } from './tool.mjs';

const example = JSON.parse(readFileSync(new URL('./example.json', import.meta.url), 'utf8'));

test('fixed fee creates a crossover', () => {
  const rows = calculate(example);
  assert.deepEqual(rows.map(r => r.differenceRub),[60,0,-50]);
  assert.equal(rows[0].A.totalRub,81960);
});
test('half a kopeck rounds up once', () => {
  const offer = {rubPerUnit:1.005, feeBps:0, fixedRub:0};
  const rows = calculate({amounts:[1,2],offers:[offer,offer]});
  assert.deepEqual(rows.map(r => r.A.totalRub),[1.01,2.01]);
});
test('invalid quote and empty purchase', () => {
  assert.throws(() => calculate({...example,amounts:[0]}));
  assert.throws(() => calculate({...example,offers:example.offers.map(o=>({...o,rubPerUnit:0}))}));
});
