import test from 'node:test'
import assert from 'node:assert/strict'
import {peaks,encode} from './audio.mjs'
test('a brief transient in either channel is retained',()=>{
  assert.deepEqual([...peaks([[0,0,0,.5],[0,-1,0,0]],2)],[1,.5])
})
test('RIFF size, rate, interleaving and saturation',()=>{
  const bin=encode([[0,-2,.5],[0,2,0]],48000,1,3)
  const v=new DataView(bin)
  assert.equal(new TextDecoder().decode(bin.slice(0,4)),'RIFF')
  assert.equal(v.getUint32(4,true),bin.byteLength-8)
  assert.equal(v.getUint16(22,true),2)
  assert.equal(v.getUint32(24,true),48000)
  assert.equal(v.getUint32(40,true),8)
  assert.deepEqual([44,46,48,50].map(i=>v.getInt16(i,true)),[-32768,32767,16384,0])
})
test('invalid selections fail',()=>assert.throws(()=>encode([[1]],8000,0,2)))
