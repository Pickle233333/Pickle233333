import {test} from 'node:test'
import assert from 'node:assert/strict'
import {check} from './check.mjs'
test('named tokens reorder, positional arguments cannot',()=>{
  const source={a:'{n} {city}',b:'%d %@',c:'%% %1$d'}
  assert.deepEqual(check({source,target:{a:'{city} {n}',b:'%@ %d',c:'%1$d'}}).issues,[['/b','Placeholder mismatch']])
})
test('nested path escaping and blank strings',()=>{
  const v=check({source:{'a/b':'Hello',a:{b:'World'}},target:{'a/b':' ',c:'ok'}})
  assert.deepEqual(v.issues.map(i=>i[0]),['/a~1b','/a/b','/c'])
})
test('non-string leaves rejected',()=>assert.throws(()=>check({source:{n:1},target:{}})))
