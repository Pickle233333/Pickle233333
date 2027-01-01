import {encode,peaks} from './audio.mjs'
const $=id=>document.getElementById(id)
const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d')
let ac, buffer, data, rate, n, bins, source, left, right, anchor, request=0, frame
function demo() {
  const sample=new Float32Array(48000*5)
  for (let i=0;i<sample.length;i++) {
    const t=i/48000, x=t%.625
    sample[i]=.48*Math.sin(2*Math.PI*(520*x-300*x*x))*Math.sin(Math.PI*x/.625)**2*(.58+.4*Math.cos(8*t))
  }
  init([sample],48000)
  range(48000,144000)
}
function init(channels,hz){
  stop()
  rate=hz;data=channels;n=data[0].length
  bins=peaks(data,Math.min(1800,n))
  $('from').max=n-1;$('to').max=n
  $('format').textContent=rate+' Hz  ·  '+(data.length===1?'Mono':'Stereo')
  range(0,n)
}
function range(a,b) {
  left=Math.max(0,Math.min(n-1,a));right=Math.min(n,Math.max(left+1,b))
  $('from').value=left;$('to').value=right
  const secs=frames=>(frames/rate).toFixed(3)+' s'
  $('a').textContent=secs(left);$('b').textContent=secs(right)
  $('duration').textContent=secs(right-left)
  draw()
}
function draw(playhead) {
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio||1,2)
  if(!w||!h)return
  if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)
    ctx.setTransform(d,0,0,d,0,0)
  }
  const l=w*left/n,r=w*right/n
  ctx.clearRect(0,0,w,h);ctx.fillStyle='#82ebd81a';ctx.fillRect(l,0,r-l,h)
  for(let x=0;x<w;x+=4){
    let v=0
    for(let i=Math.floor(x*bins.length/w);i<Math.min(bins.length,Math.ceil((x+4)*bins.length/w));i++) v=Math.max(v,bins[i])
    const y=Math.max(1.5,h*.46*Math.sqrt(v))
    ctx.fillStyle=x>=l&&x<r?'#85f9df':'#546575'
    ctx.fillRect(x,h/2-y,2,y*2)
  }
  ctx.fillStyle='#a0ffe5';for(const x of [l,r-2])ctx.fillRect(x,0,2,h)
  if(Number.isFinite(playhead)){ctx.fillStyle='#fff';ctx.fillRect(playhead*w/n,0,2,h)}
}
function stop(){
  cancelAnimationFrame(frame)
  if(source){source.onended=null;source.stop();source.disconnect();source=null}
  $('play').textContent='▶ Preview'
}
const pos=e=>Math.min(n,Math.max(0,Math.round((e.clientX-canvas.getBoundingClientRect().left)*n/canvas.clientWidth)))
canvas.onpointerdown=e=>{stop();draw();anchor=pos(e);canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId)) return
  const b=pos(e)
  range(Math.min(anchor,b),Math.max(anchor,b))
}
$('from').oninput=e=>{stop();range(Math.min(+e.target.value,right-1),right)}
$('to').oninput=e=>{stop();range(left,+e.target.value)}
$('reset').onclick=()=>{stop();range(0,n)}
function audio(){ac??=new AudioContext();return ac}
$('file').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  const key=++request
  e.target.value='';stop();draw();$('error').textContent=''
  try {
    if(file.size>20000000)throw Error('Please choose a file under 20 MB.')
    const decoded=await audio().decodeAudioData(await file.arrayBuffer())
    if(key!==request)return
    if(decoded.numberOfChannels>2||decoded.duration>300)throw Error('Use mono or stereo audio up to five minutes.')
    buffer=decoded
    init(Array.from({length:buffer.numberOfChannels},(_,i)=>buffer.getChannelData(i)),buffer.sampleRate)
    $('name').textContent=file.name
  } catch(err){if(key===request)$('error').textContent=err.message}
}
$('play').onclick=async()=>{
  if(source){stop();draw();return}
  try {
    await audio().resume()
    if(source)return
    if(!buffer){buffer=ac.createBuffer(1,n,rate);buffer.copyToChannel(data[0],0)}
    source=ac.createBufferSource();source.buffer=buffer;source.connect(ac.destination)
    const t=ac.currentTime
    source.onended=()=>{stop();draw()}
    source.start(t,left/rate,(right-left)/rate)
    $('play').textContent='■ Stop'
    function tick(){draw(Math.min(right,left+(ac.currentTime-t)*rate));frame=requestAnimationFrame(tick)}
    tick()
  } catch(e){$('error').textContent=e.message}
}
$('save').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([encode(data,rate,left,right)],{type:'audio/wav'}))
  a.download='atlas-clip.wav';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
}
demo()
new ResizeObserver(()=>draw()).observe(canvas)
