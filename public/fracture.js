// Clip a jittered grid into irregular cells. Shared boundaries match exactly.
function fracture(sprite, kind, onBreak) {
  const n = sprite.width, base = document.createElement('canvas');
  base.width = base.height = n;
  const backing = base.getContext('2d', {willReadFrequently:true});
  backing.drawImage(sprite,0,0);
  const palette = [ ['#e79841','#ffeab2'], ['#ee9170','#fff0ce'], ['#bb571a','#ffbf57'], ['#ed7595','#ffe0aa'], ['#ca721d','#ffdf67'], ['#b86727','#ffd897'] ][kind];
  const {type,scatter}=materials[kind];
  const cells=[], dust=[], random=Math.random;
  const pixels=backing.getImageData(0,0,n,n).data;
  const solid=(x,y)=>pixels[((y|0)*n+(x|0))*4+3]>120;
  for(let i=0;i<11;i++) for(let j=0;j<11;j++) {
    cells.push({x:(i+.13+.74*random())*n/11,y:(j+.13+.74*random())*n/11,stage:0});
  }
  for(const p of cells){
    let poly=[[0,0],[n,0],[n,n],[0,n]];
    for(const q of cells){
      if(q===p)continue;
      const dx=q.x-p.x,dy=q.y-p.y;
      const side=([x,y])=>(x-(p.x+q.x)/2)*dx+(y-(p.y+q.y)/2)*dy;
      const next=[];
      poly.forEach((a,i)=>{
        const b=poly[(i+1)%poly.length],u=side(a),v=side(b);
        if(u<=0)next.push(a);
        if((u<=0)!==(v<=0))next.push(a.map((x,k)=>x+(b[k]-x)*u/(u-v)));
      });
      poly=next;
    }
    if(!solid(p.x,p.y)&&!poly.some(([x,y])=>solid(x,y)))continue;
    // Both cells use the same small offsets along a shared edge.
    p.path=new Path2D();
    poly.forEach(([x,y],i)=>{
      p.path.lineTo(x,y);
      const [u,v]=poly[(i+1)%poly.length];
      const count=Math.round(Math.hypot(u-x,v-y)/9);
      for(let j=1;j<count;j++){
        const a=x+(u-x)*j/count,b=y+(v-y)*j/count;
        p.path.lineTo(a+3*Math.sin(a*.83+b*.46),b+3*Math.cos(b*.93-a*.27));
      }
    });
    p.path.closePath();
  }
  let surface=null, lastSound=-100;
  function bite(x,y,radius,now){
    let changed=false, dirty=false;
    for(const p of cells){
      if(!p.path||p.stage===2)continue;
      const a=(p.stage?p.tx:p.x)-x,b=(p.stage?p.ty:p.y)-y;
      if(Math.hypot(a,b)>radius)continue;
      if(p.stage && (now-p.time<480 || Math.hypot(a,b)>69))continue;
      changed=true;
      if(!p.stage){
        dirty=true;
        // Bake the exposed crumb and the cast shadow once, not on every frame.
        const tile=document.createElement('canvas');tile.width=tile.height=200;
        const g=tile.getContext('2d');
        g.translate(100-p.x,100-p.y);
        g.save();g.clip(p.path);g.drawImage(sprite,0,0);
        g.globalCompositeOperation='source-atop';
        g.strokeStyle=palette[0];g.lineWidth=9;g.stroke(p.path);
        g.strokeStyle=palette[1];g.lineWidth=5;g.stroke(p.path);g.restore();
        g.globalCompositeOperation='destination-over';
        g.shadowColor='#81381499';g.shadowOffsetY=9;g.shadowBlur=9;
        g.drawImage(tile,p.x-100,p.y-92);
        p.tile=tile;
        backing.globalCompositeOperation='source-atop';
        backing.strokeStyle=palette[0];backing.lineWidth=12;backing.stroke(p.path);
        backing.globalCompositeOperation='destination-out';backing.lineWidth=1;
        backing.fill(p.path);backing.stroke(p.path);
        const angle=Math.atan2(b,a)+(random()-.5)*.5, distance=(20+random()*42)*scatter;
        const clamp=v=>Math.min(n-66,Math.max(66,v));
        p.tx=clamp(p.x+Math.cos(angle)*distance);
        p.ty=clamp(p.y+Math.sin(angle)*distance);
        p.turn=(random()-.5)*(type==='cream'?.24:.85);
        p.scale=.67+random()*.21;
        p.time=now;
      }
      p.stage++;if(p.stage===2)p.tile=null;
      for(let i=0;i<(p.stage===1?6:18);i++){
        const angle=random()*Math.PI*2, speed=(25+random()*106)*scatter;
        dust.push({x:p.stage===1?p.x:p.tx,y:p.stage===1?p.y:p.ty,
          dx:Math.cos(angle)*speed,dy:Math.sin(angle)*speed,
          size:2+random()**2*(p.stage===1?6:13),angle,time:now,life:280+random()*310});
      }
    }
    if(dirty)surface=backing.getImageData(0,0,n,n);
    if(changed && now-lastSound>65){onBreak();lastSound=now}
    if(dust.length>520)dust.splice(0,dust.length-520);
  }
  function render(c,now){
    for(const p of cells){
      if(p.stage!==1)continue;
      const t=Math.max(0,Math.min(1,(now-p.time)/340)),ease=1-(1-t)**3;
      const scale=1+(p.scale-1)*ease;
      c.save();
      c.translate(p.x+(p.tx-p.x)*ease,p.y+(p.ty-p.y)*ease-26*Math.sin(t*Math.PI));
            if(type==='cream'){
        // A soft bridge of icing stretches behind the displaced piece.
        const dx=(p.x-p.tx)*ease,dy=(p.y-p.ty)*ease+26*Math.sin(t*Math.PI);
        c.lineCap='round';c.lineWidth=23;c.strokeStyle='#ffdcc6';
        c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(dx*.6,dy*.5+4,dx,dy);c.stroke();
        c.lineWidth=14;c.strokeStyle='#fff4e7';c.stroke();
      }
      c.rotate(p.turn*ease);c.scale(scale,scale);c.translate(-p.x,-p.y);
      c.drawImage(p.tile,p.x-100,p.y-100);
      c.restore();
    }
    for(const d of dust){
      const t=Math.max(0,Math.min(1,(now-d.time)/d.life)),travel=1-(1-t)**3;
      const x=d.x+d.dx*travel,y=d.y+d.dy*travel;
      c.save();c.translate(x,y);c.scale(d.size,d.size);
      c.fillStyle='#8b3c1b38';c.beginPath();c.ellipse(0,.65,1,.57,0,0,7);c.fill();
      c.translate(0,-Math.abs(Math.sin(t*6.28))*60*(1-t)/d.size);
      c.rotate(d.angle+travel*5);
      if(type==='flake')c.scale(1.65,.5);
      if(type==='jelly'||type==='cream'){
        c.fillStyle=type==='jelly'?'#f7a828db':'#fff1d9';
        c.beginPath();c.ellipse(0,0,1.08,.87,0,0,7);c.fill();
        c.fillStyle='#ffffffbc';c.beginPath();c.ellipse(-.27,-.38,.31,.17,0,0,7);c.fill();
        c.restore();continue;
      }c.fillStyle=palette[0];
      c.beginPath();c.moveTo(-1,-.36);c.lineTo(-.25,-.91);c.lineTo(.92,-.45);c.lineTo(.69,.74);c.lineTo(-.62,.62);c.fill();
      c.fillStyle=palette[1];c.beginPath();c.ellipse(-.13,-.27,.66,.42,0,0,7);c.fill();c.restore();
    }
  }
  return {bite,render,hit:(x,y)=>cells.some(p=>p.stage===1&&Math.hypot(x-p.tx,y-p.ty)<38),get surface(){return surface},get broken(){return dust.length>0}};
}



