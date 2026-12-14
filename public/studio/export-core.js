'use strict';
const ExportCore=(()=>{
 function dimensions(width,both=false,transparent=false){
  if(![1536,3072].includes(width))throw Error('Geçersiz çıktı çözünürlüğü.');
  const height=Math.round(width*4/3),gap=Math.round(width*.08),top=transparent?0:Math.round(width*.17),bottom=transparent?0:Math.round(width*.12);
  return {width:both?width*2+gap:width+(transparent?0:gap*2),height:height+top+bottom,faceWidth:width,faceHeight:height,gap,top,bottom};
 }
 function resolutionIssues(snapshot,product,sides,width,imageFor){
  const issues=[],scale=width/768,faceName=s=>(s==='front'?'Ön':'Arka');
  for(const side of sides){const key=product==='shorts'?(side==='front'?'shortsFront':'shortsBack'):side,face=snapshot[key];
   for(const logo of face.logos.filter(l=>!l.hidden)){
    if(/^data:image\/svg\+xml|\.svg(?:[?#]|$)/i.test(logo.src))continue;
    const image=imageFor(logo.src),required=Math.ceil(logo.width*scale);
    if(image?.naturalWidth&&image.naturalWidth<required)issues.push(faceName(side)+' · '+logo.name+': '+image.naturalWidth+' piksel kaynak; bu çıktıdaki yerleşim için en az '+required+' piksel genişlik önerilir.');
   }
   if(face.photo){const image=imageFor(face.photo);if(image?.naturalWidth){const scaleToFit=Math.min(730/image.naturalWidth,960/image.naturalHeight)*scale;if(scaleToFit>1.01)issues.push(faceName(side)+' fotoğrafı '+image.naturalWidth+' × '+image.naturalHeight+' piksel. Seçilen çıktıda büyütülecek; daha büyük kaynak fotoğraf ayrıntıyı korur.')}}
  }
  return issues;
 }
 return {dimensions,resolutionIssues};
})();
if(typeof module!=='undefined')module.exports=ExportCore;
