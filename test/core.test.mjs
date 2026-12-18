import test from 'node:test';
import assert from 'node:assert/strict';
import {inspect, examples, report} from '../core.mjs';
const has = (r, code) => r.issues.some(i => i.code === code);
test('consistent tables include a pending reservation and reused number at another host', () => {
  const r = inspect(examples.consistent); assert.equal(r.ok, true);
  assert.equal(r.tracked, 3); assert.equal(r.pending, 1);
});
test('find missing bits, missing link rows, owner disagreement and missing owner mappings', () => {
  const r = inspect(examples.broken);
  for (const c of ['missing-bit','missing-link','owner-mismatch','missing-user']) assert.ok(has(r,c),c);
  assert.equal(r.tracked, 3); // union, not a misleading count of either incomplete table
});
test('report ambiguous duplicate network IDs and user aliases', () => {
  const r = inspect(examples.duplicate);
  for (const c of ['duplicate-link','duplicate-alias','duplicate-mapping']) assert.ok(has(r,c),c);
});
test('detect orphan USER references', () => {
  assert.ok(has(inspect({hosts:'',links:'',users:'alice | main | remote | 1'}),'dangling-user'));
});
test('control 0, out-of-range values and malformed states are rejected with line references', () => {
  const r = inspect({hosts:'x | 0\ny | 256',links:'x | 1 | a | ready',users:'\na | main | x | -1'});
  assert.equal(r.syntaxErrors, 4); assert.equal(r.tracked, 0);
  assert.equal(r.issues.at(-1).line, 2);
});
test('duplicate host and occupied slots are visible', () => {
  const r = inspect({hosts:'x | 1,1\nx | 2', links:'',users:''});
  assert.ok(has(r,'duplicate-host')); assert.ok(has(r,'duplicate-slot')); assert.equal(r.tracked,2);
});
test('same alias belongs to different users without collision', () => {
  const r = inspect({...examples.consistent,users:examples.consistent.users.replace('alice | file','alice | transfer')});
  assert.equal(r.ok,true);
});
test('shared budget includes other links and counts pending reservations', () => {
  assert.equal(inspect(examples.consistent,61).ok,true);
  assert.ok(has(inspect(examples.consistent,62),'capacity'));
});
test('empty inventories are a valid empty model, with CRLF and blank lines accepted', () => {
  assert.equal(inspect({hosts:'\n',links:'\r\n',users:''}).ok,true);
  const x = Object.fromEntries(Object.entries(examples.consistent).map(([k,v])=>[k,v.replaceAll('\n','\r\n')]));
  assert.equal(inspect(x).ok,true);
});
test('reject oversized inputs, missing inventories and invalid allowance', () => {
  assert.throws(()=>inspect({...examples.consistent,hosts:'x'.repeat(20001)}),RangeError);
  assert.throws(()=>inspect({...examples.consistent,hosts:'\n'.repeat(200)}),RangeError);
  assert.throws(()=>inspect({}),TypeError);
  for (const x of [-1,65,1.5,NaN,'4']) assert.throws(()=>inspect(examples.consistent,x),RangeError);
});
test('labels cannot smuggle extra columns or executable markup', () => {
  assert.ok(has(inspect({hosts:'<img> | 1',links:'a | 1 | b | pending | extra',users:''}),'syntax'));
});
test('export identifies errors and model limitations', () => {
  const s = report(inspect(examples.broken));
  assert.match(s,/owner-mismatch/); assert.match(s,/Malformed rows are excluded/);
});
