const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test');
const file=name=>fs.readFileSync(__dirname+'/../public/studio/'+name);
const env={window:{},devicePixelRatio:1,hex:()=>[0,0,0],Response,DecompressionStream,fetch:async url=>new Response(file(url.split('?')[0]))};
vm.runInNewContext(file('fit6-render.js').toString(),env);
for(const collar of ['crew','v'])test('3D '+collar+' surface coordinates and depth',async()=>{
 const fit=env.window.FitView;
 let pixels,renderWidth;
 const ctx={createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),putImageData:f=>{pixels=f.data;renderWidth=f.width}};
 const r=fit.create({getContext:t=>t==='2d'?ctx:null,clientWidth:320,clientHeight:400});
 r.block(await fit.load(collar));
 for(let i=0;i<2;i++)r.texture(i,{getContext:()=>({getImageData:()=>({data:new Uint8Array(4194304).fill(255)})})});
 for(const fit6 of ['slim','regular','loose'])for(const angle of [0,Math.PI]){
  r.draw({angle,zoom:1,pitch:0},{fit6},false);
  const h=r.pick(160,190),right=r.pick(185,190);
  assert.equal(h.face,angle?'back':'front');
  assert.ok(h.x>345&&h.x<440&&h.y>315&&h.y<630);
  assert.ok(right.x>h.x+20&&right.face===h.face);
  assert.equal(r.pick(0,0),null);
  assert.equal(pixels[(Math.round(190*renderWidth/320)*renderWidth+renderWidth/2)*4+3],255);
 }
});
for(const collar of ['v','crew'])test('3D '+collar+' sleeve placement, drag and detail texture',async()=>{
 const fit=env.window.FitView;
 const ctx={createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),putImageData(){}};
 const r=fit.create({getContext:t=>t==='2d'?ctx:null,clientWidth:320,clientHeight:400});
 r.block(await fit.load(collar));
 for(let i=0;i<2;i++)r.texture(i,{width:r.hd,getContext:()=>({getImageData:(x,y,w,h)=>({data:new Uint8Array(w*h*4).fill(255)})})});
 for(const back of [false,true])for(const sign of [-1,1]){
  const focus={face:back?'back':'front',x:back?376+sign*270:408+sign*274,y:286,part:2};
  r.draw({angle:(back?Math.PI:0)-sign*.52,zoom:2.6,pitch:0,focus},{fit6:'regular'},false);
  const h=r.pick(160,200),a=r.pick(139,200),b=r.pick(181,200);
  assert.equal(h?.face,focus.face);
  assert.ok(Math.hypot(h.x-focus.x,h.y-focus.y)<12,JSON.stringify({h,focus}));
  assert.ok(a?.x<h.x&&h.x<b?.x&&a.face===h.face&&b.face===h.face,JSON.stringify({a,h,b}));
 }
 r.release();
});
vm.runInNewContext(file('tailoring.js').toString(),env);
test('V8 trim geometry and body topology',async()=>{
 const variants=new Set();
 for(const id of ['crew','v','notch','overlap','lace','polo','open-polo','zip-polo','henley','mandarin']){
  const base=await env.window.FitView.load(['v','notch','overlap','lace','open-polo'].includes(id)?'v':'crew');
  const mesh=env.tailorBlock(base,id);
  assert.ok(mesh.p.every(Number.isFinite)&&mesh.n<65536&&mesh.index.every(i=>i<mesh.n));
  variants.add(require('node:crypto').createHash('sha256').update(mesh.p).digest('hex'));
 }
 assert.equal(variants.size,10);
});
vm.runInNewContext(file('kit9.js').toString(),env);
test('V9 kit geometry and portrait export',async()=>{
 const fit=env.window.FitView,shirt=env.tailorBlock(await fit.load('crew'),'polo');
 for(const style of ['plain','single','double']){
  const m=env.completeKit(shirt,style);
  assert.ok(m.n<65536&&m.p.every(Number.isFinite)&&m.index.every(n=>n<m.n));
  assert.equal(m.p.some((v,i)=>i%11===9&&v===7),style!=='plain');
 }
 const ctx={createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}),putImageData:f=>ctx.last=f};
 const r=fit.create({getContext:t=>t==='2d'?ctx:null,clientWidth:240,clientHeight:400});
 r.block(env.completeKit(shirt,'double'));
 for(let i=0;i<4;i++)r.texture(i,{width:16,getContext:()=>({getImageData:()=>({data:new Uint8Array(1024).fill(255)})})});
 for(const angle of [0,1.57,Math.PI]){
  r.draw({angle,pitch:0,zoom:1},{},false,{width:270,height:480});
  const {width,height,data}=ctx.last;assert.equal(height,480);
  for(const y of [100,260,400])assert.ok(data.slice(y*width*4,(y+1)*width*4).some(x=>x===255));
 }
});
