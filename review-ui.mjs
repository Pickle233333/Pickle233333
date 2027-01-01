const $=id=>document.getElementById(id)
export function start(check) {
  let sample,report
  function render() {
    const box=$('rows')
    box.replaceChildren()
    $('save').disabled=true
    try{
      if($('data').value.length>3000000)throw Error('Use the CLI for inputs above 3 MB.')
      report=check(JSON.parse($('data').value))
      const {items,issues}=report
      $('status').textContent=items+' items · '+issues.length+' issues'
      for(const [path,msg] of issues.slice(0,150)){
        const row=document.createElement('li')
        const part=document.createElement('code')
        part.textContent=path
        row.append(part,document.createTextNode(msg))
        box.append(row)
      }
      if(issues.length>150)box.append('First 150 shown. Export for full results.')
      $('save').disabled=false
    }catch(err){$('status').textContent=err.message}
  }
  function show(text){$('data').value=text;render()}
  $('data').oninput=()=>{$('save').disabled=true;$('status').textContent='Edited · run check';$('rows').replaceChildren()}
  $('run').onclick=render
  $('reset').onclick=()=>show(sample)
  $('file').onchange=async e=>{
    const item=e.target.files[0]
    if(!item)return
    e.target.value=''
    if(item.size>3000000){$('status').textContent='Use the CLI above 3 MB.';return}
    show(await item.text())
  }
  $('save').onclick=()=>{
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}))
    link.download=document.title.split(' ·')[0]+' report.json'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),5000)
  }
  fetch('./sample.json').then(r=>r.text()).then(text=>{
    sample=text;$('reset').disabled=false
    if(!$('data').value)show(text)
  }).catch(()=>{$('status').textContent='Open a JSON file to begin.'})
}
