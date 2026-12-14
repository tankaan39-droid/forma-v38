'use strict';
/* Optional presentation weave, evaluated in material coordinates at output resolution.
   It adds a surface treatment; it does not reconstruct source-photo detail. */
const FabricSurface=(()=>{
 const modes={photo:'Fotoğraf dokusu',fine:'İnce dokuma',mesh:'Mikro örgü'};
 function create(mode,amount=60,footprint=1){
  if(!['fine','mesh'].includes(mode)||!Number.isFinite(amount)||amount<=0)return null;
  const period=mode==='fine'?.85:1.5,scale=Math.max(0,Math.min(1,amount/100)),attenuation=Math.max(0,1-footprint/period);if(attenuation<.01)return null;
  const k=2*Math.PI/period,strength=scale*attenuation*(mode==='fine'?.045:.065);
  return mode==='fine'?(u,v)=>1+strength*(Math.sin(u*k)*Math.cos(v*k*.92)+Math.sin((u+v)*k*.5)*.3):
   (u,v)=>1+strength*(.25-Math.pow(Math.max(0,Math.cos(u*k)*Math.cos(v*k)),3));
 }
 return {modes,create};
})();
if(typeof module!=='undefined')module.exports=FabricSurface;
