import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import * as api from '../dist/forma.mjs'

const sha = buffer => createHash('sha256').update(buffer).digest('hex')
const file=async name=>readFile(new URL('../public/studio/'+name,import.meta.url))
const globals={window:{},devicePixelRatio:1,Response,DecompressionStream,
  fetch:async name=>new Response(await file(name.split('?')[0]))}
vm.createContext(globals)
for(const name of ['hex','patterns','tailoring','kit9','fit6-render']){
  vm.runInContext((await file(name+'.js')).toString(),globals)
}
const loadSource=globals.window.FitView.load
const oldFetch=globalThis.fetch
const previousRatio=globalThis.devicePixelRatio
globalThis.devicePixelRatio=1
const loads=[]
// Limit the fixture to the two files that are actually shipped alongside the module.
globalThis.fetch=async url=>{
  assert.equal(url.protocol,'file:')
  assert.match(url.pathname,/\/dist\/fit6-(crew|v)\.bin$/)
  loads.push(url.pathname)
  return new Response(await readFile(url))
}
test.after(()=>{
  globalThis.fetch=oldFetch
  if(previousRatio===undefined)delete globalThis.devicePixelRatio
  else globalThis.devicePixelRatio=previousRatio
})

test('All ten neckline buffers and indices equal the raw V38 output',async()=>{
  const expected=['crew','v','notch','overlap','lace','polo','open-polo','zip-polo','henley','mandarin']
  assert.deepEqual([...api.necklines].sort(),[...expected].sort())
  for(const name of expected){
    const raw=await loadSource(['v','overlap','lace','open-polo','notch'].includes(name)?'v':'crew')
    const direct=globals.tailorBlock(raw,name)
    const packaged=await api.garment(name)
    assert.equal(sha(packaged.p),sha(direct.p),name)
    assert.equal(sha(packaged.index),sha(direct.index),name)
  }
  assert.equal(loads.length,2)
})
test('Full kit matches the original for all three sock options',async()=>{
  const base=globals.tailorBlock(await loadSource('crew'),'zip-polo')
  for(const bands of ['plain','single','double']){
    const reference=globals.completeKit(base,bands)
    const result=await api.garment('zip-polo',bands)
    assert.equal(sha(reference.p),sha(result.p))
    assert.equal(sha(reference.index),sha(result.index))
  }
})
test('Unknown values fail before any new model request',async()=>{
  const n=loads.length
  await assert.rejects(api.garment('custom'),RangeError)
  await assert.rejects(api.garment('v','custom'),RangeError)
  assert.equal(loads.length,n)
})
test('The 40 real pattern masks match at 32,000 points',()=>{
  assert.equal(new Set(api.PATTERNS.map(p=>p.id)).size,40)
  const check=vm.runInContext('({PATTERNS,patternMask})',globals)
  assert.equal(JSON.stringify(check.PATTERNS),JSON.stringify(api.PATTERNS))
  for(const {id} of api.PATTERNS)for(let i=0;i<800;i++){
    const args=[id,(i%32)*24-384,Math.floor(i/32)*42,[65,90,125][i%3]]
    assert.equal(api.patternMask(...args),check.patternMask(...args))
  }
})

function target(fit,block) {
  const width=192,height=240
  let output
  const context={createImageData:(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)}), putImageData:f=>{output=f}}
  const r=fit.create({clientWidth:width,clientHeight:height,getContext:name=>name==='2d'?context:null})
  r.block(block)
  for(let slot=0;slot<(block.kit?4:2);slot++){
    const data=new Uint8ClampedArray(128*128*4)
    for(let j=0;j<data.length;j+=4){
      data.set([(j>>2)%128,slot*52+40,(j>>9)%128,255],j)
    }
    r.texture(slot,{width:128,height:128,getContext:()=>({getImageData:()=>({data})})})
  }
  return (view,state)=>{
    r.draw(view,state,false,{width,height})
    const hits=[]
    for(const y of [66,113,174])for(let x=18;x<=174;x+=13)hits.push(r.pick(x,y))
    assert.ok(output.data.some((v,i)=>i%4===3&&v===255))
    return {digest:sha(output.data),hits:JSON.stringify(hits)}
  }
}

test('CPU frames and surface picks agree in 12 views with different fits and lighting',async()=>{
  let samples=0
  for(const team of [false,true]){
    const base=globals.tailorBlock(await loadSource('crew'),'crew')
    const a=target(globals.window.FitView,team?globals.completeKit(base,'double'):base)
    const b=target(api.FitView,await api.garment('crew',team?'double':null))
    for(let i=0;i<6;i++){
      const view={angle:i*Math.PI/3,pitch:i%2?.05:0,zoom:1}
      const look={base:'#153f38',collar:'#d4ed99',liningColor:'#101d3a',sleeve:'#153f38',
        fit6:['slim','regular','loose'][i%3],light8:['soft','studio','contrast'][i%3]}
      const reference=a(view,look)
      assert.deepEqual(b(view,look),reference)
      samples+=JSON.parse(reference.hits).length
    }
  }
  assert.equal(samples,468)
})
test('Studio layout, artwork, contrast and fabric helpers remain callable',()=>{
  const area=api.BackPanel.geometry({backPanelMode:'full',base:'#123456'})
  assert.equal(api.BackPanel.coverage(area,376,490),1)
  assert.equal(api.LogoAlignment.contains({x:408,y:200,width:38},{aspect:1},408,200),true)
  assert.deepEqual(api.ArtworkCore.order({front:{logos:[{id:'crest'}]},sponsor:'a'},'jersey','front'),['text:sponsor','crest'])
  assert.equal(api.ReadabilityCore.ratio(1,0),21)
  assert.equal(api.ExportCore.dimensions(3072,false,true).height,4096)
  assert.ok(Number.isFinite(api.FabricSurface.create('mesh',50,.2)(300,440)))
})
test('The sheet adapter stages a rectangular input at V38 dimensions',()=>{
  const prev=globalThis.document
  try{
    const sample={width:768,height:1024}
    let call
    const g={drawImage(...args){call=args}}
    globalThis.document={createElement:()=>({getContext:()=>g})}
    const canvas=api.sheet(sample)
    assert.deepEqual([canvas.width,canvas.height],[1024,1024])
    assert.deepEqual(call,[sample,0,0,1024,1024])
    assert.throws(()=>api.sheet(sample,750),RangeError)
  }finally{if(prev===undefined)delete globalThis.document;else globalThis.document=prev}
})
