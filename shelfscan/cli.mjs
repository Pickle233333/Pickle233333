import {readdir, lstat, writeFile, readFile} from 'node:fs/promises'
import {createReadStream} from 'node:fs'
import {createHash} from 'node:crypto'
import {join, resolve, extname, basename} from 'node:path'
import {pathToFileURL} from 'node:url'

const groups = {apk:'Android',ipa:'iOS',zip:'Archive',mp4:'Media',mov:'Media',png:'Media',svg:'Media',jpg:'Media',html:'Web',pdf:'Notes',csv:'Notes',txt:'Notes',md:'Notes'}
export async function scan(root, omit='shelf.html') {
  const files=[], buckets=new Map(), skipped=[]
  async function walk(dir, path='') {
    for (const e of await readdir(dir,{withFileTypes:true})) {
      if (e.name.startsWith('.') || e.name==='node_modules' || (!path && e.name===omit)) continue
      const file=join(dir,e.name), name=path+e.name
      try {
        const info=await lstat(file,{bigint:true})
        if (info.isSymbolicLink()) continue
        if (info.isDirectory()) {await walk(file,name+'/'); continue}
        if (!info.isFile()) continue
        const size=Number(info.size), id=info.dev+'-'+info.ino
        const item={name,size,kind:groups[extname(name).slice(1).toLowerCase()]??'Other',time:Number(info.mtimeMs)}
        files.push(item)
        if(!buckets.has(size)) buckets.set(size,new Map())
        const bucket=buckets.get(size)
        if(!bucket.has(id)) bucket.set(id,{file,id,refs:[]})
        bucket.get(id).refs.push(item)
      } catch {skipped.push(name)}
    }
  }
  await walk(root)
  let copies=0, bytes=0, sets=0
  for(const [size,bucket] of buckets) {
    if(bucket.size<2 || !size) continue
    const hashes=new Map()
    for(const {file,refs,id} of bucket.values()) {
      try {
        const hash=createHash('sha256')
        for await(const chunk of createReadStream(file)) hash.update(chunk)
        const info=await lstat(file,{bigint:true})
        if(info.dev+'-'+info.ino!==id || Number(info.size)!==size || Number(info.mtimeMs)!==refs[0].time) throw Error()
        const hex=hash.digest('hex')
        if(!hashes.has(hex)) hashes.set(hex,[])
        hashes.get(hex).push(refs)
      } catch {skipped.push(refs[0].name)}
    }
    for(const same of hashes.values()) if(same.length>1) {
      sets++; copies+=same.length-1; bytes+=size*(same.length-1)
      for(const refs of same) for(const row of refs) row.match=sets
    }
  }
  files.sort((a,b)=>b.time-a.time||a.name.localeCompare(b.name))
  return {files,sets,copies,bytes,skipped}
}
export async function render(data,demo=false) {
  const source=await readFile(new URL('report.html',import.meta.url),'utf8')
  return source.replace('/*DATA*/null',()=>JSON.stringify({...data,demo}).replaceAll('<','\\u003c'))
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url) {
  const [root,out='shelf.html']=process.argv.slice(2)
  if(!root || !out.endsWith('.html') || basename(out)!==out) throw Error('Usage: node cli.mjs DIRECTORY [new-name.html]')
  const data=await scan(root,out)
  await writeFile(join(root,out),await render(data),{flag:'wx'})
  console.log(JSON.stringify({files:data.files.length,sets:data.sets,extraCopies:data.copies,extraBytes:data.bytes,skipped:data.skipped.length}))
}
