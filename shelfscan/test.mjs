import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,writeFile,link,rm} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {scan,render} from './cli.mjs'
test('separates equal-length files and counts hard links once',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'shelfscan-'))
 t.after(()=>rm(dir,{recursive:true}))
 for(const [file,content] of Object.entries({'a':'aa','b':'bb','c':'aa','.secret':'aa','shelf.html':'aa','empty':''})) await writeFile(join(dir,file),content)
 await link(join(dir,'c'),join(dir,'alias'))
 const r=await scan(dir)
 assert.deepEqual([r.files.length,r.sets,r.copies,r.bytes,r.skipped.length],[5,1,1,2,0])
 assert.equal(r.files.find(f=>f.name==='b').match,undefined)
})
test('escapes script delimiters and replacement tokens',async()=>{
 const s=await render({files:[{name:'</script>$&'}]})
 assert(!s.includes('</script>$&'))
 assert(s.includes('\\u003c/script>$&'))
 new Function(s.split('<script>')[1].split('</script>')[0])
})
