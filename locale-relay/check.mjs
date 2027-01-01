// Compare nested string maps without flattening literal dots in keys.
function flatten(map, path='', out=new Map()) {
  if (path.length>4000 || !map || Array.isArray(map) || typeof map!=='object')
    throw Error('Use nested objects with text leaves.')
  for (const [name,value] of Object.entries(map)) {
    const pointer=path+'/'+name.replaceAll('~','~0').replaceAll('/','~1')
    if(typeof value==='string')out.set(pointer,value)
    else flatten(value,pointer,out)
  }
  return out
}
function tokens(value) {
  const names=[], positional=[]
  for(const m of value.matchAll(/%%|%(?:\d+\$)?(?:\.\d+)?(?:lld|ld|lu|[@dsifu])|\{\{?\s*[\w.-]+\s*\}\}?/g)){
    if(m[0]==='%%') continue
    if(m[0][0]==='%'&&!m[0].includes('$')) positional.push(m[0])
    else names.push(m[0].replace(/\s/g,''))
  }
  return JSON.stringify([names.sort(),positional])
}
export function check(input) {
  if(!input?.source||!input?.target) throw Error('Provide source and target objects.')
  const source=flatten(input.source),target=flatten(input.target),issues=[]
  for (const [path,original] of source) {
    const text=target.get(path)
    if(text===undefined)issues.push([path,'Missing translation'])
    else if(original.trim()&&!text.trim())issues.push([path,'Empty translation'])
    else if(tokens(original)!==tokens(text))issues.push([path,'Placeholder mismatch'])
  }
  for(const key of target.keys())if(!source.has(key))issues.push([key,'Unexpected translation'])
  return {items:source.size,issues}
}
