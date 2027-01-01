// Combine per-channel maxima so even a single-sample transient remains visible.
export function peaks(channels,width) {
  const bins=new Float32Array(width)
  for (const data of channels) {
    const scale=width/data.length
    for(let i=0;i<data.length;i++){
      const k=Math.floor(i*scale)
      bins[k]=Math.max(bins[k],Math.abs(data[i]))
    }
  }
  return bins
}
export function encode(channels,rate,from,to) {
  if (![1,2].includes(channels.length)||!Number.isInteger(rate)||rate<1||
      !Number.isInteger(from)||!Number.isInteger(to)||from<0||to<=from||
      channels.some(c=>to>c.length)) throw RangeError('Invalid channel format or range')
  const stride=channels.length*2, size=(to-from)*stride
  const view=new DataView(new ArrayBuffer(44+size))
  const tag=(p,t)=>[...t].forEach((c,i)=>view.setUint8(p+i,c.charCodeAt(0)))
  const u32=(p,v)=>view.setUint32(p,v,true)
  const u16=(p,v)=>view.setUint16(p,v,true)
  tag(0,'RIFF');u32(4,36+size);tag(8,'WAVE');tag(12,'fmt ')
  u32(16,16);u16(20,1);u16(22,channels.length);u32(24,rate)
  u32(28,rate*stride);u16(32,stride);u16(34,16);tag(36,'data');u32(40,size)
  let pos=44
  for(let i=from;i<to;i++) for(const data of channels){
    const x=Math.max(-1,Math.min(1,data[i]))
    view.setInt16(pos,Math.round(x*(x<0?32768:32767)),true)
    pos+=2
  }
  return view.buffer
}
