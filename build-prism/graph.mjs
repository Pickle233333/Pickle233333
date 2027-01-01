// Infinite-worker CPM. The reverse pass gives float, including tied critical paths.
export function analyze(tasks) {
  if (!Array.isArray(tasks) || !tasks.length || tasks.length > 5000)
    throw Error('Expected an array of 1–5000 tasks.')
  const byID = new Map(), order = [], ready = []
  for (const task of tasks) {
    const { id, ms, deps = [] } = task || {}
    if (typeof id !== 'string' || !id.trim() || id.length>100 || byID.has(id))
      throw Error('Each task needs a unique name of 1–100 characters.')
    if (!Number.isSafeInteger(ms) || ms<1 || ms>86400000)
      throw Error('Use integer durations from 1 to 86400000 ms.')
    if (!Array.isArray(deps) || new Set(deps).size!==deps.length)
      throw Error('Expected a list of distinct dependency names.')
    byID.set(id,{id,ms,deps,start:0,pending:deps.length,next:[]})
  }
  for (const node of byID.values()) {
    if (!node.pending) ready.push(node)
    for (const id of node.deps) {
      if (!byID.has(id)) throw Error('Unknown dependency in '+node.id)
      byID.get(id).next.push(node)
    }
  }
  let total=0, serial=0
  for (const node of ready) {
    order.push(node)
    node.end=node.start+node.ms
    total=Math.max(total,node.end)
    serial+=node.ms
    for (const child of node.next) {
      child.start=Math.max(node.end,child.start)
      if (!--child.pending) ready.push(child)
    }
  }
  if (order.length!==tasks.length) throw Error('Dependency cycle detected.')
  for (let i=order.length-1;i>=0;i--) {
    const n=order[i]
    n.latest=n.next.reduce((end,c)=>Math.min(end,c.latest),total)-n.ms
  }
  return {total, serial, rows:order.map(({id,start,end,latest,ms,deps})=>
    ({id,ms,deps,start,end,slack:latest-start}))}
}
