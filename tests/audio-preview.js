// One real press, sustained rub and lift per material, dry fracture at most once.
(async()=>{
  const rate=44100, length=rate*materials.length*2;
  const offline=new OfflineAudioContext(1,length,rate);
  const out=offline.createGain();out.gain.value=.68;
  out.connect(offline.createDynamicsCompressor()).connect(offline.destination);
  for(const [i,m] of materials.entries()){
    const start=i*2+.05, voice=makeRub(offline,out,noise,m.type);
    playTexture(offline,out,noise,m.type,'press',start);
    voice.set(.55,start+.18);voice.set(.93,start+.42);voice.set(.39,start+.71);
    voice.set(.84,start+.87);voice.set(0,start+1.16);
    if(['cookie','flake','glaze'].includes(m.type))playTexture(offline,out,noise,m.type,'break',start+m.hold/1000);
    playTexture(offline,out,noise,m.type,'release',start+1.2);
  }
  const samples=(await offline.startRendering()).getChannelData(0);
  const levels=[];
  for(let i=0;i<materials.length;i++){
    let peaks=[];
    for(let j=0;j<3;j++){
      const start=Math.floor((i*2+j*.6+.05)*rate);
      const peak=samples.slice(start,start+rate*.55).reduce((p,v)=>Math.max(p,Math.abs(v)),0);
      if(!(peak>.001&&peak<1))throw Error(`Audio peak ${peak} at ${i},${j}`);
      peaks.push(+(20*Math.log10(peak)).toFixed(1));
    }
    levels.push([materials[i].type,...peaks]);
  }
  const pcm=new Int16Array(samples.length);
  for(let i=0;i<samples.length;i++)pcm[i]=Math.round(samples[i]*32767);
  const bytes=new Uint8Array(pcm.buffer);let data='';
  for(let i=0;i<bytes.length;i+=8192)data+=String.fromCharCode(...bytes.subarray(i,i+8192));
  return {levels,pcm:btoa(data)};
})()

