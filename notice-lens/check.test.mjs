import {test} from 'node:test'
import assert from 'node:assert/strict'
import {check} from './check.mjs'
const r={id:'asset',creator:'A',source:'https://example.org',license:'MIT',notice:'license.txt',modified:false}
test('complete inventory',()=>assert.equal(check([r]).issues.length,0))
test('duplicate, invalid URL and missing change notes',()=>{
  assert.equal(check([r,{...r,source:'bad',modified:true}]).issues.length,3)
})
test('unresolved rights and bad rows',()=>{
  assert.deepEqual(check([{...r,license:'UNKNOWN'}]).issues[0][1],'Unresolved license')
  assert.throws(()=>check([null]))
})
