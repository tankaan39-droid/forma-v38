'use strict';
// The two base blocks share a 109-column torso. Fit the trim to the
// actual front panel so that it stays attached when seen in profile.
function tailorBlock(block,style){
 const p=block.p.slice(),extra=[],faces=[];
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const mix=(a,b,t)=>a+(b-a)*t;
 function surface(x,y){
  const col=clamp(54+Math.asin(clamp(x*.98645/19.15,-1,1))*54/1.406,1,106);
  const at=(r,k)=>{const j=(109*r+Math.floor(col))*11+k;return mix(p[j],p[j+11],col%1)};
  let r=1;while(r<48&&at(r,1)>y)r++;
  return mix(at(r-1,2),at(r,2),clamp((at(r-1,1)-y)/Math.max(.01,at(r-1,1)-at(r,1)),0,1));
 }
 function grid(n,m,part,fn){
  const start=block.n+extra.length/11;
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   const u=i/n,v=j/m,[x,y,d]=fn(u,v);
   const z=surface(x,y)+d;
   const a=fn(u+.001,v),b=fn(u,v+.001);
   for(const q of [a,b]){q[2]+=surface(q[0],q[1])-z;q[0]-=x;q[1]-=y}
   const nx=a[1]*b[2]-a[2]*b[1],ny=a[2]*b[0]-a[0]*b[2],nz=a[0]*b[1]-a[1]*b[0],l=(nz<0?-1:1)*Math.max(1e-12,Math.hypot(nx,ny,nz));
   extra.push(x,y,z,nx/l,ny/l,nz/l,408,150,0,part,0);
   if(i&&j){const k=start+j*(n+1)+i;faces.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}
  }
 }
 const polo=style.includes('polo'),zip=style==='zip-polo',open=style==='open-polo';
 const drop=['v','overlap','lace','open-polo','notch'].includes(style)?25.55:28.32;
 let band=0;
 for(let i=0;i<p.length;i+=11){
  const x=p[i],y=p[i+1],part=p[i+9],sg=p[i+8]?-1:1;
  if(style==='mandarin'&&part===1)p[i+1]+=1.9*Math.floor((band++%234)/18)/12;
  if(style==='notch'&&Math.abs(x)<7&&y>19)p[i+1]+=2.6*Math.sin(Math.PI*Math.abs(x)/7)*clamp((y-19)/7,0,1)*(sg>0?1:0);
  const shoulder=Math.exp(-((y-24)**2)/110)*clamp((Math.abs(x)-10)/12,0,1);
  p[i]*=1+.027*shoulder;
 }
 if(polo)for(const sign of [-1,1]){
  grid(26,16,1,(u,v)=>{
   const x=sign*mix(8.2*(1-u)+1.25*u,10.8-5.4*u,v);
   const y=mix(36.1-(36.1-drop)*Math.pow(u,.72),33.5-(open?10:8.1)*u,v);
   return [x,y,.38+.52*Math.sin(v*Math.PI)+.18*u];
  });
 }
 if(zip||style==='polo'||style==='henley'||style==='lace'){
  const h=zip?10:style==='henley'?8:6;
  grid(10,28,1,(u,v)=>[(u-.5)*(zip?1.6:3),drop+.3-h*v,.25+.08*Math.sin(u*Math.PI)]);
  if(zip){
   grid(4,48,4,(u,v)=>[(u-.5)*.42,drop-h*v,.42+.05*Math.cos(v*105)]);
   grid(5,8,4,(u,v)=>[(u-.5)*.69,drop-1.6*v,.58]);
  }else if(style!=='lace')for(let i=0;i<(style==='henley'?3:2);i++)
   grid(20,5,4,(u,v)=>[.45*v*Math.cos(6.2832*u),drop-1.35-2.32*i+.45*v*Math.sin(6.2832*u),.62-.19*v*v]);
  else for(let i=0;i<3;i++)for(const side of [-1,1])
   grid(18,4,4,(u,v)=>[side*(u-.5)*3.6,drop-.45-i*1.6-1.5*u+.29*v,.57+side*.07+.09*Math.sin(Math.PI*v)]);
 }
 if(style==='overlap')grid(22,10,1,(u,v)=>[-3.2+4.65*u,29.65-4.45*u+1.65*v,.42+.23*Math.sin(v*Math.PI)]);
 finishJersey(p);
 if(!extra.length)return {...block,p};
 const data=new Float32Array(p.length+extra.length);data.set(p);data.set(extra,p.length);
 const index=new Uint16Array(block.index.length+faces.length);index.set(block.index);index.set(faces,block.index.length);
 return {p:data,index,n:data.length/11};
}

// Keep the UVs and joins intact while adding asymmetric drape to the existing cut.
function finishJersey(p){
 const bump=x=>Math.exp(-x*x);
 function drape(x,y){
  const side=Math.abs(x),dir=Math.sign(x);
  const tuck=(line,width)=>bump((line-.8)/(width*1.45))-.95*bump(line/width);
  const arm=1.5+(17-side)*(.83+.16*dir);
  const tension=bump((side-16)/5.8)*(
   .69*tuck(y-arm-14,1.12)+.42*tuck(y-arm-19+dir*1.4,1.44)-
   .59*tuck(y+arm-13+dir*1.9,1.36));
  const belly=.97*tuck(y+21+.36*x-.014*x*x,1.85)*bump((x-8)/9.6)
   -.62*tuck(y+27-.52*x+.31*Math.sin(x*.31),1.63)*bump((x+9.8)/7.4);
  const fall=.93*tuck(side-11.4-.13*(y+25)+.72*Math.sin(y*.14+dir),1.76)*bump((y+33+dir*4)/13);
  const sleeve=bump((side-22.8)/4.1)*bump((y-13)/8.2)*(
   .47*tuck(y-14+.83*(side-22)+dir*1.3,1.17)+.36*tuck(y-11-.4*(side-22),1.65));
  return tension+belly+fall+sleeve;
 }
 function hem(x,y){return bump((y+35)/7)*(.49*Math.sin(x*.29+.7)+.34*Math.sin(x*.53-.3))}
 const step=.06;
 const seam=(distance,width)=>.105*bump((distance-width*1.2)/width)-.22*bump(distance/width);
 for(let i=0;i<p.length;i+=11){
  const x=p[i],y=p[i+1],z=p[i+2],part=p[i+9],vertex=(i/11)%17241;
  const fold=drape(x,y),depth=Math.hypot(z,4),side=z/depth;
  const dz=1+16*fold/(depth**3);
  const hy=(hem(x,y+step)-hem(x,y-step))/(2*step);
  const hx=(hem(x+step,y)-hem(x-step,y))/(2*step);
  const nz=p[i+5]/dz;
  const ny=(p[i+4]-side*nz*(drape(x,y+step)-drape(x,y-step))/(2*step))/(1+hy);
  const nx=p[i+3]-hx*ny-side*nz*(drape(x+step,y)-drape(x-step,y))/(2*step);
  const norm=Math.hypot(nx,ny,nz)||1;
  p[i+1]+=hem(x,y);p[i+2]+=fold*side;
  p[i+3]=nx/norm;p[i+4]=ny/norm;p[i+5]=nz/norm;
  let finish=0;
  if(part===0){
   const row=Math.floor(vertex/109),column=vertex%109;
   // Trace the sewn joins from the panel grid, including the turned bottom edge.
   finish=seam((114-row)*.62,.48)+seam((112-row)*.62,.40)*.48;
   const sideDistance=Math.min(column,108-column)*.57;
   finish+=seam(sideDistance-.62,.48)*(row<36?1:.75);
  }else if(part===2){
   const column=(vertex-(vertex<15465?13689:15465))%41;
   finish=seam((37-column)*.52,.51)+seam((35-column)*.52,.42)*.54;
   finish+=seam(column*.51-.66,.46)*.81;
  }else if(part===1){
   finish=.04*Math.cos(17*x+9*z)-.13*bump(p[i+10]/.28);
  }
  p[i+10]=finish;
 }
}
