// Bake a rounded height field for each pastry layer. The light stays in screen
// space even for mirrored croissant folds and rotated paws.
function pastryLight(ctx, path, radius, gloss = .2, strength = 1) {
  const scale = ctx.canvas.width / 600;
  const m = ctx.getTransform();
  const resolution = Math.min(360, ctx.canvas.width);
  const ratio = resolution / ctx.canvas.width;
  const mask = document.createElement('canvas');
  mask.width = mask.height = resolution;
  const g = mask.getContext('2d', {willReadFrequently:true});
  g.scale(ratio,ratio);
  g.transform(m.a,m.b,m.c,m.d,m.e,m.f);
  if(typeof path === 'string') path = new Path2D(path);
  g.fill(path);
  g.resetTransform();
  const width = Math.max(3, radius * scale * ratio);
  const layer = document.createElement('canvas');
  layer.width = layer.height = resolution;
  const h = layer.getContext('2d', {willReadFrequently:true});
  // Different blur radii form the shoulder, the bevel and the broad dome.
  const fields = [.12,.46,1.05].map(r => {
    h.clearRect(0,0,resolution,resolution);
    h.filter = `blur(${width*r}px)`;
    h.drawImage(mask,0,0);
    return h.getImageData(0,0,resolution,resolution).data;
  });
  const image = g.getImageData(0,0,resolution,resolution), data = image.data;
  const step = Math.max(1, Math.round(width*.085));
  const height = new Float32Array(resolution**2);
  for(let i=0;i<height.length;i++){
    const a=i*4+3;
    height[i]=(fields[0][a]*.12+fields[1][a]*.4+fields[2][a]*.48)*width/(255*step);
  }
  const row = resolution*step;
  for(let i=row;i<height.length-row;i++){
    const j=i*4;
    if(!data[j+3])continue;
    const x=height[i-step]-height[i+step], y=height[i-row]-height[i+row];
    const z=1/Math.sqrt(1+x*x+y*y);
    const diffuse=(-.56*x-.68*y+.48)*z;
    const spec=Math.pow(Math.max(0,(-.32*x-.4*y+.858)*z),28);
    const light=(diffuse-.49)*.46 + gloss*spec;
    const occ=(1-z)*.21;
    const bright=light>occ;
    data[j]=bright?255:100;data[j+1]=bright?254:33;data[j+2]=bright?239:12;
    data[j+3]*=Math.min(.72,Math.abs(light-occ)*strength);
  }
  g.putImageData(image,0,0);
  ctx.save();ctx.clip(path);ctx.resetTransform();
  ctx.drawImage(mask,0,0,ctx.canvas.width,ctx.canvas.height);ctx.restore();
}
