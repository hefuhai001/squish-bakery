const fs=require('fs'),{spawn}=require('child_process'),{pathToFileURL}=require('url'),path=require('path');
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
const profile=fs.mkdtempSync(path.join(require('os').tmpdir(),'bakery-'));
const chrome=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--no-first-run','--disable-background-networking','--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'],{windowsHide:true,stdio:'ignore'});
try{
let port;for(let i=0;i<60&&!port;i++){await wait(100);try{port=fs.readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').split('\n')[0]}catch{}}
const [page]=await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();const ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0,map=new Map();ws.onmessage=e=>{let m=JSON.parse(e.data);if(m.id)map.get(m.id)(m.result||m.error);if(m.method==='Runtime.exceptionThrown')console.error(m.params.exceptionDetails.exception.description)};
const send=(method,params={})=>new Promise(resolve=>{map.set(++id,resolve);ws.send(JSON.stringify({id,method,params}))});
const run=async expression=>(await send('Runtime.evaluate',{expression,returnByValue:true,userGesture:true})).result.value;
const size=(width,height)=>send('Emulation.setDeviceMetricsOverride',{width,height,mobile:false,deviceScaleFactor:1});const snap=async name=>fs.writeFileSync(path.join(__dirname,name+'.png'),Buffer.from((await send('Page.captureScreenshot')).data,'base64'));
await send('Runtime.enable');await size(1280,800);await send('Page.navigate',{url:pathToFileURL(path.resolve(__dirname,'../public/index.html')).href});await wait(1450);await snap('desktop');
let mouse=(type,x,y)=>send('Input.dispatchMouseEvent',{type,x,y,button:'left',clickCount:1});await mouse('mousePressed',640,340);await wait(180);await mouse('mouseMoved',690,355);await wait(55);console.log(await run('[touches.size,audio?.state,velocity,dents[0]?.depth]'));await snap('pressed');await mouse('mouseReleased',690,355);await wait(1100);console.log(await run('[dents.length,raf,model.style.transform]'));
await snap('broken');console.log('broken after release',await run('pieces.broken'));
await run('resetBtn.click()');await wait(360);console.log('reset',await run('!pieces.broken'));
await mouse('mousePressed',640,340);await wait(1250);await snap('crushed');await mouse('mouseReleased',640,340);
const rendered=await send('Runtime.evaluate',{expression:fs.readFileSync(path.join(__dirname,'audio-preview.js'),'utf8'),returnByValue:true,awaitPromise:true});
if(rendered.exceptionDetails) throw Error(rendered.exceptionDetails.exception.description);
const {levels,pcm}=rendered.result.value;
console.log('Peak dBFS: press/fracture, drag, release',levels);
const data=Buffer.from(pcm,'base64'),header=Buffer.alloc(44);
header.write('RIFF');header.writeUInt32LE(36+data.length,4);header.write('WAVEfmt ',8);
header.writeUInt32LE(16,16);header.writeUInt16LE(1,20);header.writeUInt16LE(1,22);
header.writeUInt32LE(44100,24);header.writeUInt32LE(88200,28);header.writeUInt16LE(2,32);
header.writeUInt16LE(16,34);header.write('data',36);header.writeUInt32LE(data.length,40);
fs.writeFileSync(path.join(__dirname,'materials.wav'),Buffer.concat([header,data]));
const counts=await run(`(()=>{
 const actual=playTexture, calls=[];
 playTexture=(a,b,c,type,event)=>calls.push(event);
 try{return materials.map((m,i)=>{
   select(i);calls.length=0;press(1,345,390);
   for(let j=0;j<12;j++){
     pieces.bite(190+30*j,390,90,1000+j*180);
     friction(.65);
   }
   release(1);reset();return [m.type,calls.join(',')];
 })}finally{playTexture=actual}
})()`);
console.log('12 fracture passes per gesture:',counts);
for(const [type,events] of counts){
 const expected=['cookie','flake','glaze'].includes(type)?'press,break,release':'press,release';
 if(events!==expected)throw Error(type+' repeated transient');
}
await size(390,844);await run('nav.children[1].click()');await wait(500);await snap('mobile');
await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:195,y:355}]});await wait(520);await snap('mobile-crush');console.log('touch',await run('touches.size'));await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});console.log(await run('sound.click();[enabled,...Array.from(nav.children,b=>{b.click();return chosen})]'));const results=await run(`Array.from(nav.children,b=>{
 b.click();pieces.bite(340,430,110,100);pieces.render(ctx,450);
 const first=pieces.broken;pieces.bite(340,430,150,800);pieces.render(ctx,1200);
 reset();return first&&!pieces.broken;
})`);console.log('fracture/reset per pastry',results);if(!results.every(Boolean))throw Error('fracture failed');
await size(1280,800);await run('shareBtn.click()');await wait(600);await snap('share-modal');
fs.writeFileSync(path.join(__dirname,'share.png'),Buffer.from((await run('poster.toDataURL("image/png")')).split(',')[1],'base64'));
console.log('share poster',await run('[!shareModal.hidden,poster.width,poster.height]'));await run('closeShare.click()');await wait(200);
await run('tipBtn.click()');await wait(400);await snap('tip-modal');
console.log('tip modal',await run('[!tipModal.hidden,tipQr.complete,tipQr.naturalWidth]'));await run('closeTip.click()');await wait(200);
await size(1200,550);
await run(`document.body.innerHTML='';document.body.style='display:flex;flex-wrap:wrap;justify-content:center;background:#ffe1bf';for(let i=0;i<materials.length;i++){let tile=bake(i,560);tile.style='width:375px;height:375px;filter:drop-shadow(4px 9px 5px #8f401e38)';document.body.append(tile)}`);
await size(1200,755);await snap('models');
await send('Browser.close');ws.close();
}finally{chrome.kill()}
})().catch(e=>{console.error(e);process.exit(1)})







