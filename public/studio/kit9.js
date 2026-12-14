'use strict';
// Each half of the shorts follows a photographic panel. At the fork the
// inner boundary rolls under the leg, preserving one continuous waistband.
function completeKit(base,bands){
 const v=[],ix=[],pi=Math.PI,cos=Math.cos,sin=Math.sin;
 const ease=t=>Math.max(0,Math.min(1,t));
 function panel(nx,ny,back,part,point){
  const first=base.n+v.length/11;
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const u=i/nx,t=j/ny,p=point(u,t),a=point(u+.0001,t),b=point(u,t+.0001);
   for(let k=0;k<3;k++){a[k]-=p[k];b[k]-=p[k]}
   const x=a[1]*b[2]-a[2]*b[1],y=a[2]*b[0]-a[0]*b[2],z=a[0]*b[1]-a[1]*b[0];
   const d=Math.max(1e-12,Math.hypot(x,y,z))*(p[6]||1);
   v.push(p[0],p[1],p[2],x/d,y/d,z/d,p[3],p[4],back,part,p[5]);
   if(i&&j){const k=first+j*(nx+1)+i;ix.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1)}
  }
 }
 for(const dir of [-1,1]){
  for(const back of [0,1]){
   const f=back?-1:1;
   panel(30,48,back,5,(u,t)=>{
    const split=ease((t-.34)/.29),s=split*split*(3-2*split),a=u*pi*.5;
    const width=16.6+3.6*Math.sin(Math.min(t*2.6,pi/2))+1.5*t;
    const gap=2.45*ease((t-.62)/.38),r=(width-gap)/2;
    const x=(1-s)*width*sin(a)+s*(gap+r*(1-cos(2*a)));
    const fold=sin(14*a+.7*sin(t*8)+dir)*.28+cos(23*a-t*4)*.13;
    const z=((1-s)*(back?11:9.8)*cos(a)+s*8.55*sin(2*a))*(1+.04*sin(7*t))+
     (fold+.15*cos(34*a)*ease(1-9*t))*sin(2*a);
    const y=-39-41*t+.85*cos(2*a)*t*t+.21*sin(9*a)*t;
    const outer=252+106*Math.min(1,t*1.45),inner=48*ease((t-.62)/.38);
    return [dir*x,y,f*z,383+dir*f*(inner+(outer-inner)*(x-gap)/(width-gap)),164+t*706,Math.min(Math.abs(t-.095),Math.abs(t-.96))*6,-dir*f];
   });
  }
  // Contoured calf, turned cuff, heel and a rounded toe.
  const rows=[[0,4.95,0,1],[.75,5.12,0,1],[1.5,5,0,1],[2.25,5,0,1],[3,5,0,1],[3.75,5,0,1],[4.5,5,0,1],[5,4.8,0,1],[9,5.23,-.2,1.08],[14,5.5,-.6,1.15],[20,5.14,-.6,1.12],[27,4.24,0,1.1],[34,3.45,0,1.17],[39,3.18,0,1.22],[42,3.3,0,1.35],[44,3.46,1.1,1.76],[46,3.7,3.4,2.25],[48,3.95,5.45,2.67],[50,3.8,5.7,2.73],[51.6,3.21,5.7,2.98],[52.2,.02,5.6,1]];
  const start=v.length/11;
  for(let j=0;j<rows.length-1;j++){
   const stripe=bands!=='plain'&&(j===2||bands==='double'&&j===4);
   panel(48,2,0,stripe?7:6,(u,t)=>{
    const [h,r,z,b]=rows[j].map((q,k)=>q+t*(rows[j+1][k]-q)),a=u*pi*2;
    const rib=(h<5?.055:.022)*cos(24*a);
    return [dir*(11.4+Math.max(h-39,0)*.11)+(r+rib)*sin(a),-87-h,z+(r+rib)*b*cos(a),384,480,Math.min(1,Math.abs(h-5)), -1];
   });
  }
  // Share normals across the calf and heel rings. Keep the turned cuff crisp.
  const stride=49*3;
  for(let j=8;j<rows.length-1;j++)for(let i=0;i<49;i++){
   const a=11*(start+j*stride+i)+3,b=a-49*11;
   for(let k=0;k<3;k++)v[a+k]=v[b+k]=(v[a+k]+v[b+k])/2;
  }
 }
 const p=new Float32Array(base.p.length+v.length),index=new Uint16Array(base.index.length+ix.length);
 p.set(base.p);p.set(v,base.p.length);index.set(base.index);index.set(ix,base.index.length);
 return {p,index,n:p.length/11,kit:true};
}
