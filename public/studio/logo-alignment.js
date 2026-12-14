'use strict';
/* Bounds describe visible ink, including rotation and asymmetric PNG padding. */
const LogoAlignment=(()=>{
 function box(logo,metrics={}){const {aspect=1,left:l=0,right:q=1,top:t=0,bottom:b=1}=metrics,w=logo.width,h=w*aspect,r=(logo.rotation||0)*Math.PI/180,c=Math.cos(r),s=Math.sin(r),points=[];for(const x of [(l-.5)*w,(q-.5)*w])for(const y of [(t-.5)*h,(b-.5)*h])points.push({x:logo.x+x*c-y*s,y:logo.y+x*s+y*c});const left=Math.min(...points.map(p=>p.x)),right=Math.max(...points.map(p=>p.x)),top=Math.min(...points.map(p=>p.y)),bottom=Math.max(...points.map(p=>p.y));return {left,right,top,bottom,cx:(left+right)/2,cy:(top+bottom)/2,width:right-left,height:bottom-top}}
 function contains(logo,metrics={},x,y,padding=10){const {aspect=1,left=0,right=1,top=0,bottom=1}=metrics,w=logo.width,h=w*aspect,r=-(logo.rotation||0)*Math.PI/180,c=Math.cos(r),s=Math.sin(r),dx=x-logo.x,dy=y-logo.y,u=dx*c-dy*s,v=dx*s+dy*c;if(metrics.mask){
  const {mask,cols,rows}=metrics,px=(u/w+.5)*cols,py=(v/h+.5)*rows;
  if(px>=0&&px<cols&&py>=0&&py<rows&&mask[Math.floor(py)*cols+Math.floor(px)])return true;
  if(!padding)return false;
  // A small physical margin for narrow strokes, never the entire PNG rectangle.
  const rx=Math.min(24,Math.ceil(padding*cols/w)),ry=Math.min(24,Math.ceil(padding*rows/h));
  for(let j=Math.max(0,Math.floor(py)-ry);j<Math.min(rows,Math.floor(py)+ry+1);j++)
   for(let i=Math.max(0,Math.floor(px)-rx);i<Math.min(cols,Math.floor(px)+rx+1);i++)if(mask[j*cols+i])return true;
  return false;
 }
 return u>=(left-.5)*w-padding&&u<=(right-.5)*w+padding&&v>=(top-.5)*h-padding&&v<=(bottom-.5)*h+padding}
 function snap(moving,targets,threshold,centerX=384){const candidates={x:[],y:[]},mine=moving.box;for(const target of targets){for(const [axis,anchors]of [['x',['left','cx','right']],['y',['top','cy','bottom']]])for(const anchor of anchors){const delta=target.box[anchor]-mine[anchor];if(Math.abs(delta)<=threshold)candidates[axis].push({axis,delta,at:target.box[anchor],anchor,reference:target.box,id:target.id})}}
  for(const [axis,delta,at]of [['x',centerX-mine.cx,centerX],['y',512-mine.cy,512]])if(Math.abs(delta)<=threshold)candidates[axis].push({axis,delta,at,anchor:axis==='x'?'cx':'cy',canvas:true});const x=candidates.x.sort((a,b)=>Math.abs(a.delta)-Math.abs(b.delta))[0],y=candidates.y.sort((a,b)=>Math.abs(a.delta)-Math.abs(b.delta))[0];return {dx:x?.delta||0,dy:y?.delta||0,guides:[x,y].filter(Boolean)}}
 function align(logo,metrics,reference,referenceMetrics,action,centerX=384){const mine=box(logo,metrics),other=box(reference,referenceMetrics),next={...logo};if(action==='height'||action==='width'){const factor=action==='height'?other.height/mine.height:other.width/mine.width;if(Number.isFinite(factor)&&factor>0)next.width=Math.max(1,Math.min(768,next.width*factor));const resized=box(next,metrics);next.x+=mine.cx-resized.cx;next.y+=mine.cy-resized.cy}
  else if(action==='mirror'){next.x+=2*centerX-other.cx-mine.cx;next.y+=other.cy-mine.cy}
  else{const anchor={top:'top',middle:'cy',bottom:'bottom'}[action];if(!anchor)throw Error('Unknown alignment action');next.y+=other[anchor]-mine[anchor]}return next}
 return {box,contains,snap,align};
})();
if(typeof module!=='undefined')module.exports=LogoAlignment;
