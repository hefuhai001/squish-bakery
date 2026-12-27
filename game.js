'use strict';
const desk=document.querySelector('#desk'),model=document.querySelector('#model'),nav=document.querySelector('nav'),sound=document.querySelector('#sound');
const ctx=model.getContext('2d'),N=model.width;
const menu=materials;
let chosen=0,enabled=true,audio,master,noise,rub,splitPlayed=false;
function unlock(){
 if(!enabled)return;
 if(!audio){
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  audio=new AC();master=audio.createGain();master.gain.value=.68;master.connect(audio.createDynamicsCompressor()).connect(audio.destination);
  noise=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate);let samples=noise.getChannelData(0);for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
  rub=makeRub(audio,master,noise,menu[chosen].type);
 }
 if(audio.state==='suspended')audio.resume().catch(()=>{});
}
function friction(speed){rub?.set(enabled?speed:0)}
function play(event){
 if(!audio||!enabled)return;
 const type=menu[chosen].type;
 if(event==='break'){
   if(splitPlayed || !['cookie','flake','glaze'].includes(type))return;
   splitPlayed=true;
 }
 playTexture(audio,master,noise,type,event);
}
let sprite,pieces,original,frame,raf=0,last=0,velocity=0;const touches=new Map();let dents=[];
function reset(){pieces=fracture(sprite,chosen,()=>play('break'));model.style.transform="";cancelAnimationFrame(raf);raf=0;touches.clear();dents=[];velocity=0;friction(0);desk.classList.remove('active');ctx.putImageData(original,0,0)}
function select(i){chosen=i;if(audio){rub.dispose();rub=makeRub(audio,master,noise,menu[i].type)}sprite=bake(i,N);original=sprite.getContext('2d').getImageData(0,0,N,N);frame=ctx.createImageData(N,N);reset();Array.from(nav.children).forEach((b,j)=>b.setAttribute('aria-pressed',j===i));model.animate([{transform:'translateY(-5%) scale(.94)'},{transform:'scale(1.06,.92)',offset:.58},{transform:'none'}],{duration:370,easing:'ease-out'})}
menu.forEach(({name,label},i)=>{const b=document.createElement('button');const tag=document.createElement('small');tag.textContent=label;b.append(bake(i,220),name,tag);nav.append(b);b.onclick=()=>{unlock();select(i);play('release')}});select(0);
sound.onclick=()=>{enabled=!enabled;sound.setAttribute('aria-pressed',enabled);sound.querySelector('use').setAttribute('href',enabled?'#volume':'#mute');sound.querySelector('span').textContent=enabled?'音效开':'音效关';unlock();if(audio)master.gain.setTargetAtTime(enabled?.68:0,audio.currentTime,.015);if(enabled)play('release')};
document.querySelector('#resetBtn').onclick=()=>{reset();model.animate([{transform:'scale(.95,1.06)'},{transform:'none'}],250)};
function point(e){const r=model.parentElement.getBoundingClientRect();return {x:(e.clientX-r.left)*N/r.width,y:(e.clientY-r.top)*N/r.height}}
function press(id,x,y){if(touches.size>=4||touches.has(id))return;unlock();if(!touches.size){splitPlayed=false;play('press')}let d={x,y,dx:0,dy:0,depth:0,held:true,age:0,distance:0,next:menu[chosen].hold};touches.set(id,d);dents.push(d);if(dents.length>6)dents.splice(dents.findIndex(item=>!item.held),1);desk.classList.add('active');if(!raf){last=performance.now();raf=requestAnimationFrame(update)}}
function release(id){const d=touches.get(id);if(!d)return;d.depth=Math.max(.2,d.depth);d.held=false;d.releasedAt=performance.now();touches.delete(id);if(!touches.size){play('release');velocity=0;desk.classList.remove('active');friction(0)}}
desk.onpointerdown=e=>{if(e.button!==0)return;let {x,y}=point(e);if(x<0||x>=N||y<0||y>=N||(!original.data[4*(Math.floor(x)+N*Math.floor(y))+3]&&!pieces.hit(x,y)))return;desk.setPointerCapture(e.pointerId);press(e.pointerId,x,y)};
desk.onpointermove=e=>{const d=touches.get(e.pointerId);if(!d)return;const p=point(e),clamp=v=>Math.max(100,Math.min(N-100,v));let x=clamp(p.x),y=clamp(p.y),a=x-d.x,b=y-d.y;d.dx=Math.max(-65,Math.min(65,d.dx+a));d.dy=Math.max(-65,Math.min(65,d.dy+b));const length=Math.hypot(a,b);
for(let i=1;i<=Math.ceil(length/32);i++){
 const f=i/Math.ceil(length/32);
 if(d.distance+length*f>menu[chosen].slide)pieces.bite(d.x+a*f,d.y+b*f,79,performance.now());
}
d.distance+=length;d.x=x;d.y=y;velocity=Math.min(1,velocity+Math.hypot(a,b)*.015);};
desk.onpointerup=desk.onpointercancel=desk.onlostpointercapture=e=>release(e.pointerId);
model.onkeydown=e=>{if(e.code==='Space'){e.preventDefault();if(!e.repeat)press('key',360,360)}};model.onkeyup=model.onblur=()=>release('key');window.addEventListener('blur',()=>{for(const id of touches.keys())release(id)});
function update(now){const dt=Math.max(1,Math.min(60,now-last));last=now;velocity*=Math.exp(-dt/140);friction(velocity);
 for(const d of dents){d.depth+=((d.held?1:0)-d.depth)*(1-Math.exp(-dt/(d.held?menu[chosen].attack:menu[chosen].decay)));d.dx*=Math.exp(-dt/140);d.dy*=Math.exp(-dt/140)}
 dents=dents.filter(d=>d.held||d.depth>.003);for(const d of touches.values()){
  d.age+=dt;
  if(d.age>=d.next){
   pieces.bite(d.x,d.y,Math.min(211,75+(d.age-menu[chosen].hold)*.095),now);
   d.next=d.age+165;
  }
 }
 if(!dents.length){
  model.style.transform='';raf=0;
  ctx.putImageData(pieces.surface||original,0,0);pieces.render(ctx,now);return;
 }
 deform();pieces.render(ctx,now);raf=requestAnimationFrame(update)
}
// Inverse displacement, compact radial falloff and a moving rim highlight.
function deform(){const mat=menu[chosen];
 const src=(pieces.surface||original).data,out=frame.data,radius=menu[chosen].radius;
 out.set(src);
 const xs=dents.map(d=>d.x),ys=dents.map(d=>d.y);
 const left=Math.max(0,Math.floor(Math.min(...xs)-radius));
 const right=Math.min(N,Math.ceil(Math.max(...xs)+radius));
 const top=Math.max(0,Math.floor(Math.min(...ys)-radius));
 const bottom=Math.min(N,Math.ceil(Math.max(...ys)+radius));
 for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
  let dx=0,dy=0,light=0,weight=0;
  for(let k=0;k<dents.length;k++){
   const d=dents[k], a=x-d.x, b=y-d.y, r=1-(a*a+b*b)/(radius*radius);
   if(r<=0)continue;
   const f=r*r*r*d.depth;
   dx+=f*(a*mat.depth-d.dx*mat.drag);
   dy+=f*(b*mat.depth-d.dy*mat.drag+12);
   light+=f*(a*.00185+b*.00255-.135);
   weight+=f;
  }
  if(!weight)continue;
  const blend=1/Math.max(1,weight);
  const u=Math.round(x+dx*blend),v=Math.round(y+dy*blend);
  if(u<0||u>=N||v<0||v>=N)continue;
  const i=(y*N+x)*4,j=(v*N+u)*4;
  light*=blend;
  out[i]=src[j]*(1+light);
  out[i+1]=src[j+1]*(1+light*1.38);
  out[i+2]=src[j+2]*(1+light*1.6);
  out[i+3]=src[j+3];
 }
 ctx.putImageData(frame,0,0);
 const z=pieces.broken?0:Math.min(2,dents.reduce((n,d)=>n+d.depth,0));
 const bounce=mat.type==='jelly'&&!pieces.broken ? dents.reduce((total,d)=>{
  if(d.held)return total;
  const elapsed=performance.now()-d.releasedAt;
  return total+Math.sin(elapsed*.038)*Math.exp(-elapsed/156)*.093;
 },0):0;
 const squeeze=z*mat.depth*.055-bounce;
 model.style.transform=`scale(${1+squeeze},${1-1.16*squeeze})`;
}





