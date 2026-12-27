// Original pastry illustrations, drawn once at high resolution for the soft-body surface.
function bake(kind,size=720){
 const canvas=document.createElement('canvas'); canvas.width=canvas.height=size;
 const c=canvas.getContext('2d'); c.scale(size/600,size/600);c.lineCap=c.lineJoin='round';
 let seed=42;const rand=()=> (seed=seed*16807%2147483647)/2147483647;
 function gradient(g,colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 const lin=(a,b,...colors)=>gradient(c.createLinearGradient(0,a,0,b),colors);
 const rad=(x,y,r,...colors)=>gradient(c.createRadialGradient(x,y,0,x,y,r),colors);
 function draw(p,f,s,w=1){if(typeof p==='string')p=new Path2D(p);if(f){c.fillStyle=f;c.fill(p)}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}return p}
 function oval(x,y,a,b,f,s,w,rot=0){let p=new Path2D();p.ellipse(x,y,a,b,rot,0,Math.PI*2);return draw(p,f,s,w)}
 function local(x,y,k,fn,angle=0){c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);fn();c.restore()}
 function shade(fn,blur=14,dy=9,col='#9c41184d'){c.save();c.shadowColor=col;c.shadowBlur=blur*size/600;c.shadowOffsetY=dy*size/600;fn();c.restore()}
 function crumbs(p,n=650){c.save();c.clip(p);for(let i=0;i<n;i++){let x=rand()*600,y=rand()*600,r=.5+rand()**4*3;oval(x,y,r,r*.76,rand()>.4?'#ae531520':'#ffffff60')}c.restore()}
 const dark='#713617',cream='#fff5cf';
 function face(x,y,k){local(x,y,k,()=>{
 for(let d of [-1,1]){let a=d*89;oval(a*1.28,30,43,28,rad(a*1.28,30,42,'#ff8882','#ff9c85cc','#ffa57900'));oval(a*1.28-9,26,7,3,'#ffe4bc');shade(()=>oval(a,0,16,20,rad(a-6,-9,30,'#924c30','#401b16','#834527'), '#5c281b',1),4,3);oval(a-5,-7,5.5,6,'white');oval(a+5,8,3,3,'#f6ba87')}
 draw('M-25 12C-24 30 -4 30 0 13C4 30 24 30 25 12',null,'#60291b',7);draw('M-8 3Q-10 -3 0 -3T8 3L3 9Q0 12 -3 9Z','#60291b')})}
 function toast(){
 const p=new Path2D('M84 248Q69 170 98 107Q116 65 164 88Q200 103 222 126Q293 110 378 126Q404 101 444 86Q490 70 506 121Q528 188 514 249Q521 333 509 430Q505 488 441 500Q304 524 155 501Q94 492 90 438Q77 351 84 248Z');
 const crust=c.createLinearGradient(88,0,515,0);
 gradient(crust,['#c4581d','#eb8c39','#d57329','#be561d','#9a3812']);
 for(let i=39;i>0;i-=2)local(i*.44-8,i-12,1,()=>{
   draw(p,crust);
   draw(p,`rgba(97,25,6,${.08+.42*(i/39)**3})`);
 });
 local(-8,-12,1,()=>{
 draw(p,lin(86,510,'#ffcb64','#f39935','#ffbc50','#fca12d','#ec7825'),'#ba561b',2);crumbs(p,1300);pastryLight(c,p,37,.28,.88);
 const q='M114 248Q96 185 123 122Q131 104 155 116Q185 128 215 157Q299 140 386 157Q411 132 449 114Q471 105 479 132Q500 184 485 247Q491 338 481 424Q478 463 434 471Q301 495 165 472Q121 467 118 425Q106 337 114 248Z';
 shade(()=>draw(q,rad(274,262,256,'#fffbe6','#fff5cf','#ffecb0','#ffc165'),'#e7862d',2),14,5);
 crumbs(new Path2D(q),1650);
 c.save();c.clip(new Path2D(q));
 for(let i=0;i<390;i++){
  const x=108+rand()*390,y=117+rand()*375,r=.6+rand()**3*3.5;
  oval(x,y+1,r,r*.83,'#fffdf5ae');oval(x,y,r,r*.75,'#bb67172b');
 }
 c.restore();pastryLight(c,q,107,.14,.75);
 for(let d of [-1,1]){local(300,0,1,()=>{c.scale(d,1);let ear=draw('M115 177Q137 152 156 146Q169 143 170 192Q170 202 159 198L120 190Q107 187 115 177',lin(145,196,'#f39361','#ffb487'));pastryLight(c,ear,21,.09,.65);draw('M202 261Q207 290 201 327',null,'#ffdd87',5);for(let i=0;i<3;i++)oval(56+i*19,368+(i%2)*11,4,3,'#d87d37aa')})}
 draw('M96 193Q95 149 113 116Q125 94 148 104M206 144Q274 125 330 133',null,'#ffe694',8);
 for(let i=-1;i<=1;i++)oval(300+38*i,183,11,i===0?28:21,lin(152,211,'#f1a046','#ffd888'),null,0,i*-.22);
 for(const d of [-1,1]){
   const x=300+20*d;
   oval(x,320,43,38,rad(x-4,312,40,'#fffef2','#fffdefae','#fffbdb00'));
 }
 face(300,303,1.12);
 for(let d of [-1,1])local(300+104*d,432,1,()=>{let paw;shade(()=>paw=oval(0,0,48,38,lin(-38,38,'#fffce1','#ffeca9','#ffc066'),'#ed9c40',1),13,10,'#82350987');pastryLight(c,paw,29,.22,.83);for(let i of [-1,1])draw(`M${i*12} 33q${i*3} -8 0 -14`,null,'#d7863d',4);oval(-15,-22,13,5,'#fffdf1')},d*.17);});
 }
 function berry(x,y,k){local(x,y,k,()=>{let fruit;shade(()=>fruit=draw('M-55 24Q-48 -39 -12 -61Q0 -70 15 -60Q50 -27 55 22C62 76 -62 78 -55 24',rad(-18,-31,97,'#ffaca0','#ff5961','#d42543'),'#c73937',1));pastryLight(c,fruit,37,.35,.75);for(let j=-1;j<2;j++)for(let i=-1;i<=1;i++)oval(i*24+j*4,j*26+8,3,5,'#ffe598');oval(-18,-34,10,5,'#fff8',null,0,-.7)})}
 function cake(){
 const sponge=draw('M83 224H517V427C517 553 83 553 83 427Z',lin(224,520,'#ef953d','#ffda87','#e89140'), '#bd602b',5);
 for(let y of [306,352])local(0,y,1,()=>draw('M83 0C83 120 517 120 517 0V50C517 170 83 170 83 50Z',y===306?'#ff8082':'#fff1d4'));
 pastryLight(c,sponge,129,.11,1);let icing;shade(()=>icing=draw('M80 215C80 86 520 86 520 215V320Q497 365 466 321Q436 293 419 340Q397 388 358 348Q331 314 303 345Q255 396 221 344Q200 301 160 331Q113 362 80 301Z',lin(135,370,'white','#fff7ec','#ffd9bb'),'#e49869',4));oval(300,215,215,84,'#fffdf0');pastryLight(c,icing,76,.2,.8);for(let i=0;i<6;i++){
  const x=143+i*62,y=240+34*Math.sin(i*Math.PI/5);
  shade(()=>oval(x,y,34,17,lin(y-18,y+17,'#fffef9','#fff9f2','#f7d7b9')),6,3,'#b0693633');
  draw(`M${x-22} ${y}q14 -16 36 -8`,null,'#fff',4);
 }
 berry(204,190,.87);berry(387,176,.89);berry(296,157,1.18);face(300,394,.8)}
 function croissant(){for(let d of [-1,1])local(300,0,1,()=>{c.scale(d,1);for(let i=0;i<3;i++)local(152-i*9,409-i*80,1,()=>{let p;shade(()=>p=draw('M-76 -53Q-45 -135 56 -88Q115 -63 75 36Q54 82 9 94Q-23 103 -29 63Z',rad(-7,-43,145,'#ffe497','#ffb43e','#d5681d','#9f3b12'),dark,3));crumbs(p);pastryLight(c,p,55,.26,.8);draw('M-54 -52Q-24 -98 40 -69M-51 -37Q-17 -78 24 -63',null,'#ffdc80',6)},.7-i*.63)});
 let fold;shade(()=>fold=draw('M158 181C142 90 458 90 442 181L392 377Q380 418 300 410Q220 418 208 377Z',lin(120,410,'#e38824','#ffcb61','#ffad36','#f08421','#ad4a17'), '#b85a21',2));pastryLight(c,fold,93,.32,.94);
 c.save();c.clip(fold);
 for(let i=0;i<17;i++){
  const y=166+i*4.5+rand()*2;
  draw(`M168 ${y} Q270 ${y-71} 440 ${y-4}`,null,i%2?'#b35a2038':'#ffedac88',1+rand()*2);
 }
 c.restore();draw('M188 177Q229 126 345 147M194 188Q232 155 303 157',null,'#ffe798',8);face(300,281,.86)}
 function donut(){let ring=new Path2D();ring.arc(300,307,225,0,Math.PI*2);ring.moveTo(356,293);ring.arc(300,293,56,0,Math.PI*2,true);draw(ring,lin(80,530,'#b35521','#fcab48','#ffcb73','#c46529'),dark,2);pastryLight(c,ring,62,.12,.64);
 local(0,-20,1,()=>{let p=new Path2D();for(let i=0;i<360;i++){let t=i*Math.PI/180,r=213+8*Math.cos(t*13);p.lineTo(300+r*Math.cos(t),302+r*Math.sin(t))}p.closePath();p.moveTo(358,300);p.arc(300,300,58,0,Math.PI*2,true);shade(()=>draw(p,rad(245,205,310,'#ffe5e9','#ffa9c6','#ef648e'),'#d44e72',2));pastryLight(c,p,85,.44,1);draw("M142 258Q152 201 214 168M231 160l10 -4",null,"#fffdedbe",10);for(let i=0;i<65;i++){let a=rand()*6.28,r=90+rand()*101,x=300+Math.cos(a)*r,y=300+Math.sin(a)*r;if(y>325&&y<451&&Math.abs(x-300)<118)continue;oval(x,y,11,4,['#fff9e3','#ffdf68','#7edcce','#c77955'][i%4],null,0,a*5)}});face(300,388,.69)}
 function pudding(){const custard=draw('M151 188H449L512 411C547 562 53 562 88 411Z',lin(185,530,'#ed8e24','#ffdd65','#ffeb87','#ed982a'),'#be5b1c',5);pastryLight(c,custard,152,.24,1);let syrup;shade(()=>syrup=draw('M142 189C143 69 457 69 458 189L470 252Q445 305 412 258Q390 230 368 267Q329 316 291 278Q267 253 235 281Q214 303 185 266Q153 279 132 251Z',lin(108,288,'#ffb751','#b84213','#942d0d'),dark,4));oval(300,182,152,64,'#d96521');pastryLight(c,syrup,64,.44,.78);oval(234,160,45,10,'#ffb970',null,0,-.26);berry(307,110,.85);draw('M413 312Q430 352 436 394M438 412l1 7',null,'#fffdd788',12);face(300,358,1.02);draw('M154 303L135 391',null,'#fff5b8',13)}
 function cookie(){
  const edge=new Path2D();
  for(let i=0;i<180;i++){
   const t=i*Math.PI/90, r=218+4*Math.cos(13*t)+3*Math.sin(27*t);
   edge.lineTo(300+r*Math.cos(t),288+r*Math.sin(t));
  }
  edge.closePath();
  for(let i=21;i>0;i-=2)local(i*.24,i,1,()=>draw(edge,'#ac5524'));
  draw(edge,rad(252,207,310,'#ffe19d','#ffc569','#d37b30'),'#b96220',3);
  crumbs(edge,3200);pastryLight(c,edge,64,.1,.84);
  for(const [x,y,r] of [[173,169,19],[245,131,15],[352,135,20],[419,210,24],[152,238,12],[122,340,16],[195,405,24],[294,444,17],[385,408,17],[458,357,23],[284,209,13],[324,371,9],[200,206,9]]){
   local(x,y,r/20,()=>{
    shade(()=>draw('M-21 0Q-19 -17 -6 -19L10 -15Q25 -9 18 9L6 18Q-15 21 -21 0',lin(-20,18,'#a15632','#542216','#3e1c11')),5,4);
    oval(-6,-10,7,3,'#ffdb9f70');
   },rand()*3);
  }
  face(298,288,.96);
 }
 ;[toast,cake,croissant,donut,pudding,cookie][kind]();return canvas;
}





