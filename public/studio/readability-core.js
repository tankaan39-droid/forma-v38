'use strict';
const ReadabilityCore=(()=>{
 const linear=Float64Array.from({length:256},(_,i)=>{const n=i/255;return n<=.04045?n/12.92:Math.pow((n+.055)/1.055,2.4)}),rgb=h=>h.slice(1).match(/../g).map(s=>parseInt(s,16));
 const luminance=c=>linear[c[0]]*.2126+linear[c[1]]*.7152+linear[c[2]]*.0722,ratio=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
 function analyze({background,mask,color,outlineColor='#000000',outline=0,bounds=null,threshold=2.5,shadeWithMask=false}){
  if(!background||!mask||background.width!==mask.width||background.height!==mask.height)throw Error('Okunabilirlik görsellerinin boyutları eşleşmiyor.');
  const width=background.width,height=background.height,bg=background.data,ink=mask.data,fillRGB=rgb(color),strokeRGB=rgb(outlineColor),fill=luminance(fillRGB),stroke=luminance(strokeRGB),protectedStroke=outline>=1.5&&ratio(fill,stroke)>=threshold,colors=[fill,0,1],weak=[0,0,0];let total=0,sum=0,minimum=Infinity,missing=0;
  const left=Math.max(0,Math.floor(bounds?.left??0)),right=Math.min(width,Math.ceil(bounds?.right??width)),top=Math.max(0,Math.floor(bounds?.top??0)),bottom=Math.min(height,Math.ceil(bounds?.bottom??height));
  for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){const i=(y*width+x)*4;if(ink[i+3]<160)continue;const weight=ink[i+3]/255;if(bg[i+3]<128){missing+=weight;continue}const light=linear[bg[i]]*.2126+linear[bg[i+1]]*.7152+linear[bg[i+2]]*.0722,shade=shadeWithMask?ink[i]/255:1,scaled=c=>linear[Math.round(c[0]*shade)]*.2126+linear[Math.round(c[1]*shade)]*.7152+linear[Math.round(c[2]*shade)]*.0722,totalRatio=Math.max(ratio(shadeWithMask?scaled(fillRGB):fill,light),protectedStroke?ratio(shadeWithMask?scaled(strokeRGB):stroke,light):0);colors[2]=shadeWithMask?linear[ink[i]]:1;total+=weight;sum+=totalRatio*weight;minimum=Math.min(minimum,totalRatio);if(totalRatio<threshold)weak[0]+=weight;for(let j=1;j<3;j++)if(ratio(colors[j],light)<threshold)weak[j]+=weight}
  if(total<8)return {available:false,samples:total,missing};
  const weakRatio=weak[0]/total,candidates=[{color:'#000000',weakRatio:weak[1]/total},{color:'#ffffff',weakRatio:weak[2]/total}].sort((a,b)=>a.weakRatio-b.weakRatio),best=candidates[0],recommendations=[];
  if(best.weakRatio+.08<weakRatio)recommendations.push({type:'color',color:best.color,label:best.color==='#ffffff'?'Beyaz yazı kullan':'Siyah yazı kullan'});
  if(!protectedStroke){const dark=ratio(fill,0),light=ratio(fill,1),outlineChoice=dark>=light?'#000000':'#ffffff';recommendations.push({type:'outline',color:outlineChoice,width:2,label:outlineChoice==='#000000'?'Koyu kontur ekle':'Açık kontur ekle'})}
  return {available:true,samples:Math.round(total),weakRatio,weakPercent:Math.round(weakRatio*100),minimumContrast:+minimum.toFixed(2),averageContrast:+(sum/total).toFixed(2),protectedStroke,recommendations,warning:weakRatio>=.15};
 }
 return {analyze,luminance,ratio};
})();
if(typeof module!=='undefined')module.exports=ReadabilityCore;
