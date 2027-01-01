import test from 'node:test'
import assert from 'node:assert/strict'
import {analyze} from './graph.mjs'
const task=(id,ms,...deps)=>({id,ms,deps})
test('joins wait for the longest input and tolerate arbitrary input order',()=>{
  const plan=analyze([task('link',8,'a','b'),task('a',6),task('b',4)])
  assert.equal(plan.total,14)
  assert.equal(plan.serial,18)
  assert.equal(plan.rows.find(r=>r.id==='b').slack,2)
})
test('tied parallel branches both have zero slack',()=>{
  assert.deepEqual(analyze([task('a',7),task('b',7)]).rows.map(r=>r.slack),[0,0])
})
test('cycles, unknown dependencies, duplicates and invalid time fail',()=>{
  for (const bad of [[task('a',1,'b'),task('b',1,'a')],[task('a',1,'z')],[task('a',1),task('a',2)],[task('a',0)]])
    assert.throws(()=>analyze(bad))
})
