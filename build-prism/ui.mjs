import {analyze} from './graph.mjs'
const $=id=>document.getElementById(id)
let base, tasks, baseline, report, bars
function load(data,name) {
  if (!Array.isArray(data)||data.length>250) throw Error('Use the CLI for more than 250 tasks.')
  baseline=analyze(data).total
  base=data
  tasks=data.map(t=>({...t}))
  $('source').textContent=name
  $('error').textContent=''
  $('pick').replaceChildren(...tasks.map((t,i)=>new Option(t.id,i)))
  $('pick').value=String(tasks.reduce((a,t,i)=>tasks[a].ms>t.ms?a:i,0))
  bars=tasks.map((t,i)=>{
    const row=document.createElement('button')
    row.innerHTML='<span></span><div><b></b></div><span></span>'
    row.firstChild.textContent=t.id
    row.onclick=()=>{$('pick').value=i;select()}
    return row
  })
  $('chart').replaceChildren(...bars)
  select()
}
function select(){
  const i=+$('pick').value
  $('time').max=Math.min(86400000,Math.max(3000,base[i].ms*3))
  $('time').value=tasks[i].ms
  draw()
}
function draw(){
  report=analyze(tasks)
  const {serial,total,rows}=report
  const diff=total-baseline
  $('total').textContent=total+' ms'
  $('serial').textContent=serial+' ms'
  $('delta').textContent=(diff>0?'+':'')+diff+' ms'
  const keyed=new Map(rows.map(r=>[r.id,r]))
  const index=+$('pick').value
  bars.forEach((bar,i)=>{
    const {start,ms,slack,deps}=keyed.get(tasks[i].id)
    bar.className=slack===0?'hot':''
    bar.setAttribute('aria-pressed',String(index===i))
    const marker=bar.querySelector('b')
    marker.style.left=start/total*100+'%'
    marker.style.width=ms/total*100+'%'
    bar.lastChild.textContent=ms+' ms'
    if (i===index) {
      $('ms').textContent=ms+' ms'
      $('detail').textContent='Slack '+slack+' ms  ·  Depends on '+(deps.join(', ')||'nothing')
    }
  })
}
$('pick').onchange=select
$('time').oninput=e=>{tasks[+$('pick').value].ms=+e.target.value;draw()}
$('reset').onclick=()=>load(base,$('source').textContent)
$('save').onclick=()=>{
  const a=document.createElement('a')
  a.download='prism-report.json'
  a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
$('file').onchange=async e=>{
  const f=e.target.files[0]
  if(!f)return
  try {
    if(f.size>1000000)throw Error('File exceeds 1 MB.')
    load(JSON.parse(await f.text()),f.name)
  } catch(err){$('error').textContent=err.message}
  e.target.value=''
}
try {load(await (await fetch('./sample.json')).json(),'Sample pipeline')}
catch { $('error').textContent='Could not load sample. Open your own JSON.' }
