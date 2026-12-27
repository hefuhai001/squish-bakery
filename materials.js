'use strict';
// The shape, fracture response and sound share a material, in bakery.js order.
const materials = [
  {name:'猫咪吐司', label:'松软海绵', type:'foam',
   radius:216, depth:.75, drag:.85, attack:78, decay:175, hold:310, slide:46, scatter:1},
  {name:'草莓蛋糕', label:'绵密奶油', type:'cream',
   radius:185, depth:.96, drag:1.15, attack:105, decay:220, hold:390, slide:62, scatter:.55},
  {name:'可颂面包', label:'酥脆千层', type:'flake',
   radius:152, depth:.38, drag:.42, attack:32, decay:105, hold:210, slide:32, scatter:1.38},
  {name:'甜甜圈', label:'脆糖软心', type:'glaze',
   radius:191, depth:.62, drag:.73, attack:55, decay:138, hold:285, slide:52, scatter:.92},
  {name:'焦糖布丁', label:'水润果冻', type:'jelly',
   radius:260, depth:.9, drag:1.28, attack:65, decay:134, hold:490, slide:84, scatter:1.08},
  {name:'曲奇饼干', label:'干脆硬壳', type:'cookie',
   radius:120,depth:.15,drag:.16,attack:28,decay:94,hold:195,slide:27,scatter:1.25}
];

// Round off hiss and upper harmonics on both the sustained and gesture voices.
// Cookie bypasses this stage entirely, including its original gain envelope.
function textureOutput(ac, output, type) {
  if (type === 'cookie') return output;
  const cutoff = {foam:1550, cream:1340, flake:2350, glaze:1820, jelly:1080};
  const low = ac.createBiquadFilter();
  low.type = 'lowpass';
  low.frequency.value = cutoff[type];
  low.Q.value = -3; // Web Audio lowpass Q is specified in dB
  low.connect(output);
  return low;
}

// A single continuous friction voice follows the hand. Each material uses a
// different resonant profile; moving the pointer never schedules one-shots.
function makeRub(ac, output, noise, type) {
  const profiles={
    foam:   [490, .65, .29, .09, 1.2],
    cream:  [315, 3.5, .73, .34, 1.7],
    flake:  [1450, .88, .14, .18, 5.2],
    glaze:  [650, 1.95, .25, .17, 3.1],
    jelly:  [210, 4.6, .69, .28, 2.3],
    cookie: [3150, 1.2, .095, .13, 6.1]
  };
  const [hz,q,level,depth,rate]=profiles[type];
  const src=ac.createBufferSource(), band=ac.createBiquadFilter(), gain=ac.createGain();
  src.buffer=noise;src.loop=true;
  gain.gain.value=0;band.type='bandpass';band.frequency.value=hz;band.Q.value=q;
  src.connect(band).connect(gain).connect(textureOutput(ac,output,type));
  const mods=[rate,rate*.61].map((f,i)=>{
    const osc=ac.createOscillator(), amt=ac.createGain();
    osc.frequency.value=f;amt.gain.value=hz*depth*(i?.34:.66);
    osc.connect(amt).connect(band.frequency);osc.start();return osc;
  });
  src.start();
  return {
    set(speed,t=ac.currentTime){
      gain.gain.setTargetAtTime(speed*level,t,speed?.055:.045);
      band.frequency.setTargetAtTime(hz*(.78+speed*.5),t,.08);
    },
    dispose(){this.set(0);for(const node of [src,...mods])node.stop(ac.currentTime+.18)}
  };
}

// Each phrase is one physical gesture, not a train of impulse sounds.
function playTexture(ac, output, noise, type, event, at=ac.currentTime) {
  const bus=textureOutput(ac,output,type);
  const up=event==='release', split=event==='break';
  const pitch=.95+Math.random()*.1;
  function sweep(curve,duration,level,q,delay=0,attack=.24){
    if(type!=='cookie')attack=Math.max(.31,attack);
    const start=at+delay, gain=ac.createGain();
    const src=q?ac.createBufferSource():ac.createOscillator();
    let freq;
    if(q){
      const band=ac.createBiquadFilter();band.type='bandpass';band.Q.value=q;
      src.buffer=noise;src.connect(band).connect(gain);freq=band.frequency;
    }else{src.connect(gain);freq=src.frequency}
    freq.setValueAtTime(curve[0]*pitch,start);
    for(let i=1;i<curve.length;i++)freq.exponentialRampToValueAtTime(curve[i]*pitch,start+duration*i/(curve.length-1));
    gain.gain.setValueAtTime(0,start);
    gain.gain.linearRampToValueAtTime(level,start+duration*attack);
    gain.gain.linearRampToValueAtTime(level*.56,start+duration*(attack+.26));
    gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
    gain.connect(bus);
    if(q)src.start(start,Math.random()*1.9);else src.start(start);
    src.stop(start+duration+.003);
  }
  switch(type){
    case 'cream': // two sliding, wet resonances; suction stretches on lift
      sweep(up?[210,280,475,680]:[470,235,345,155],up?.44:.48,.69,3.4);
      sweep(up?[360,460,760]:[680,365,525,315],.42,.29,2.7,.034);
      sweep(up?[98,127,210,260]:[160,108,135,82],.39,.036,0,.018);
      break;
    case 'foam': // soft, broadband breath, no click
      sweep(up?[275,470,640]:[670,410,185],up?.43:.5,.33,.65);
      break;
    case 'flake': // dry paper-like rustle across a broad band
      sweep(up?[920,1680]:[1870,1090,1610,735],split?.41:.29,up?.081:.15,.74);
      if(split)sweep([2300,1350,1850,1060],.31,.087,1.15,.053);
      break;
    case 'glaze': // tacky stretch and a short grainy sugar scrape
      sweep(up?[260,440,670,350]:[680,325,210],.34,.49,2.4);
      if(split)sweep([1900,1060],.19,.13,1.3);
      break;
    case 'jelly': // damped elastic wobble
      sweep(up?[125,242,145,185,136]:[215,99,156,89,127],.43,.069,0);
      sweep(up?[195,455,315]:[390,170,265],.35,.47,3.9);
      break;
    case 'cookie': // one sharp fracture and a short granular tail, no bass boom
      if(split){
        sweep([4100,1870],.063,.42,1.05,0,.048);
        sweep([1570,810],.115,.26,1.65,.006,.09);
        sweep([2950,1440],.24,.103,.83,.022);
      }else sweep([1800,1080],.12,up?.052:.092,1.1);
  }
}

