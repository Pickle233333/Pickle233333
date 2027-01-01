// This checks record completeness only. No conclusions about rights.
function url(s){
  try {const u=new URL(s);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password}
  catch{return false}
}
export function check(input) {
  if(!Array.isArray(input)||!input.length)throw Error('Provide an array of credit records.')
  const seen=new Set(),issues=[]
  input.forEach((r,index)=>{
    if(!r||typeof r!=='object'||Array.isArray(r))throw Error('Expected a record at row '+(index+1))
    const label='#'+(index+1)+' '+(typeof r.id==='string'?r.id:'')
    const present=k=>typeof r[k]==='string'&&r[k].trim().length>0
    for(const name of ['id','creator','license','source','notice']) if(!present(name))issues.push([label,'Missing '+name])
    if(present('id')){
      const id=r.id.trim()
      if(seen.has(id))issues.push([label,'Duplicate ID'])
      seen.add(id)
    }
    if(present('source')&&!url(r.source))issues.push([label,'Invalid source URL'])
    if(present('license')&&/^(unknown|noassertion|tbd|none)$/i.test(r.license.trim()))issues.push([label,'Unresolved license'])
    if(typeof r.modified!=='boolean')issues.push([label,'Specify modified as true or false'])
    else if(r.modified&&!present('changes'))issues.push([label,'Describe changes'])
  })
  return {items:input.length,issues}
}
