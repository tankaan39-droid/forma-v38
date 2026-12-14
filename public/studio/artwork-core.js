'use strict';
/* One bottom-to-top order shared by selection, rendering and delivery. */
const ArtworkCore=(()=>{
 const faceKey=(product,side)=>product==='shorts'?(side==='front'?'shortsFront':'shortsBack'):side;
 function ids(state,product,side){
  const result=[],face=state[faceKey(product,side)];
  if(product==='shorts'){if(side==='front'&&state.shortsNumber)result.push('text:shortsNumber');if(side==='front'&&state.shortsBrand==='show')result.push('manufacturer')}
  else for(const role of side==='front'?['sponsor']:['player','number'])if(state[role])result.push('text:'+role);
  return result.concat(face.logos.map(l=>l.id));
 }
 function order(state,product,side){const actual=ids(state,product,side),saved=state.artworkOrder?.[faceKey(product,side)]||[];return [...new Set(saved.filter(id=>actual.includes(id)).concat(actual))]}
 function sort(items,order,idOf=item=>item.id){const rank=new Map(order.map((id,i)=>[id,i]));return items.slice().sort((a,b)=>(rank.get(idOf(a))??order.length)-(rank.get(idOf(b))??order.length))}
 function move(order,id,delta){const result=order.slice(),i=result.indexOf(id),j=i+delta;if(i<0||j<0||j>=result.length)return null;[result[i],result[j]]=[result[j],result[i]];return result}
 return {faceKey,ids,order,sort,move};
})();
if(typeof module!=='undefined')module.exports=ArtworkCore;
