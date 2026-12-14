'use strict';
/* Back-only dye regions in the same material coordinates as the garment. */
const BackPanel=(()=>{
 const modes={off:'Deseni koru',manual:'Elle ayarlanan alanlar',both:'İsim + numara için düz alan',upper:'Üst sırt düz, altı desenli',full:'Sırt tamamen düz',name:'Yalnızca isim alanı',number:'Yalnızca numara alanı'};
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function fit(area){
  const width=clamp(+area.width||440,40,768),height=clamp(+area.height||220,24,1024);
  return {...area,width,height,x:clamp(Number.isFinite(+area.x)?+area.x:376,width/2,768-width/2),y:clamp(Number.isFinite(+area.y)?+area.y:460,height/2,1024-height/2)};
 }
 function manualRegions(opts){const color=opts.backPanelColor||opts.base;return (opts.backPanelAreas||[]).slice(0,6).map(fit).map(area=>({id:area.id,name:area.name,mode:'manual',color,left:area.x-area.width/2,right:area.x+area.width/2,top:area.y-area.height/2,bottom:area.y+area.height/2}))}
 function geometry(opts,measure){
  const mode=opts.backPanelMode;if(!modes[mode]||mode==='off')return null;
  if(mode==='manual')return manualRegions(opts)[0]||null;
  const color=/^#[a-f0-9]{6}$/i.test(opts.backPanelColor||'')?opts.backPanelColor:opts.base;
  if(mode==='full'||mode==='upper')return {mode,color,left:0,right:768,top:0,bottom:mode==='full'?1024:clamp(+opts.backPanelEnd||760,350,960)};
  const roles=mode==='name'?['player']:mode==='number'?['number']:['player','number'],padding=clamp(Number.isFinite(+opts.backPanelPadding)?+opts.backPanelPadding:28,8,80),minimumWidth=clamp(+opts.backPanelWidth||440,160,620);let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
  for(const role of roles){if(opts.textStyles?.[role]?.hidden||opts[role]==='')continue;const position=opts.back?.positions?.[role]||{x:376,y:role==='player'?290:490},size=+(role==='player'?opts.nameSize:opts.numberSize)||35,style=opts.textStyles?.[role]||{},arc=role==='player'?Math.abs(style.arc||0):0,layout=measure?.(role)||{width:role==='player'?340:Math.min(320,size*1.3),height:size},outline=(style.outline??+opts.outline)||0,halfWidth=Math.max(minimumWidth,layout.width+outline*2+padding*2)/2;
   left=Math.min(left,position.x-halfWidth);right=Math.max(right,position.x+halfWidth);top=Math.min(top,position.y-layout.height/2-arc-outline-padding);bottom=Math.max(bottom,position.y+layout.height/2+arc+outline+padding);
  }
  if(!Number.isFinite(left))return null;
  return {mode,color,left:clamp(left,0,768),right:clamp(right,0,768),top:clamp(top,0,1024),bottom:clamp(bottom,0,1024)};
 }
 function contains(region,x,y){return !!region&&x>=region.left&&x<region.right&&y>=region.top&&y<region.bottom}
 function coverage(region,x,y,footprint=1){
  if(!region)return 0;const half=footprint/2;
  return Math.max(0,Math.min(x+half,region.right)-Math.max(x-half,region.left))/footprint*Math.max(0,Math.min(y+half,region.bottom)-Math.max(y-half,region.top))/footprint;
 }
 function regions(opts,measure){if(opts.backPanelMode==='manual')return manualRegions(opts);const r=geometry(opts,measure);return r?[r]:[]}
 function freeze(opts,measure){
  // Migrate an old text-following area once, after its fonts have loaded.
  // All subsequent moves, text edits and deletions leave the area untouched.
  if(!opts.backPanelMode||opts.backPanelMode==='off'||opts.backPanelMode==='manual')return false;
  const r=geometry(opts,measure);opts.backPanelMode=r?'manual':'off';opts.backPanelAreas=r?[fit({id:'back-area-1',name:'Alan 1',x:(r.left+r.right)/2,y:(r.top+r.bottom)/2,width:r.right-r.left,height:r.bottom-r.top})]:[];return true;
 }
 // A proposal is independent of live text after acceptance. Never overwrite
 // existing regions (including a temporarily disabled manual layout).
 function propose(opts,role,color,measure){
  if(opts.backPanelAreas?.length||!['player','number'].includes(role))return null;
  const draft={...opts,backPanelMode:role==='player'?'name':'number',backPanelColor:color};
  if(!freeze(draft,measure))return null;
  const area={...draft.backPanelAreas[0],name:role==='player'?'İsim':'Numara'};
  return {backPanelMode:'manual',backPanelColor:color,backPanelAreas:[area]};
 }
 function measure(opts,g){return role=>{if(typeof JerseyFonts==='undefined'||!g.measureText)return null;const style=opts.textStyles?.[role]||{};return JerseyFonts.layout(g,opts[role]||' ',+(role==='player'?opts.nameSize:opts.numberSize),role==='player'?(opts.nameFont||opts.font):opts.numberFont,role==='player'?+opts.nameTracking:0,style.maxWidth??(role==='player'?340:320),role==='player'?(style.arc||0):0)}}
 return {modes,geometry,contains,coverage,measure,fit,regions,freeze,propose};
})();
if(typeof module!=='undefined')module.exports=BackPanel;
