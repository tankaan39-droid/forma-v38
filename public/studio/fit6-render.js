'use strict';
// A shared projection for drawing and surface hit testing, in editor coordinates.
window.FitView=(()=>{
 const models=new Map();
 function load(block){
  if(!models.has(block))models.set(block,fetch('fit6-'+block+'.bin?v=7').then(async r=>{
   if(!r.ok)throw Error('Kalıp yüklenemedi');
   const data=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
   const words=new Uint16Array(data,4);
   for(let j=11;j<words.length;j++)words[j]+=words[j-11];
   const n=new DataView(data).getUint32(0,true);
   if(!n||n>65535||data.byteLength<4+n*22)throw Error('Kalıp okunamadı');
   const packed=new Int16Array(data,4,n*11),p=Float32Array.from(packed,(x,i)=>x/[480,480,480,30000,30000,30000,32,30,1,1,256][i%11]);
   return {n,p,index:new Uint16Array(data,4+n*22)};
  }).catch(e=>{models.delete(block);throw e}));
  return models.get(block);
 }
 function create(c){
  let mesh,points,buf,depth,frame,tex=[],sizes=[],backend;
  const gl=c.getContext('webgl',{alpha:true,antialias:true,preserveDrawingBuffer:true});
  const ctx=gl?null:c.getContext('2d');
  if(gl){
   const program=gl.createProgram();
   function shader(type,src){const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(program,sh)}
   shader(gl.VERTEX_SHADER,'attribute vec3 p;attribute vec2 uv;attribute vec3 light;uniform vec2 size;varying vec2 coord;varying vec3 mat;void main(){gl_Position=vec4(p.xy/size*vec2(2.,-2.)+vec2(-1.,1.),-p.z*.01,1.);coord=uv/vec2(768.,1024.);mat=light;}');
   const derivatives=gl.getExtension('OES_standard_derivatives');
   shader(gl.FRAGMENT_SHADER,`${derivatives?'#extension GL_OES_standard_derivatives : enable\n':''}precision highp float;
    uniform sampler2D front,back,shortF,shortB; uniform vec3 neck,lining,body,arm,socks,stripes,shortColor,trim; uniform float weave;
    varying vec2 coord;varying vec3 mat;
    void main(){
      float part=mod(floor(mat.z+.5),8.);
      vec4 dye=mat.z>7.5?texture2D(back,coord):texture2D(front,coord);
      vec3 color=mix(part>1.5?arm:body,dye.rgb,smoothstep(.12,.98,dye.a));
      if(part>.5&&part<1.5)color=neck;
      if(part>2.5)color=lining;if(part>3.5)color=trim;
      if(part>4.5){
       vec4 cloth=mat.z>7.5?texture2D(shortB,coord):texture2D(shortF,coord);
       color=part>6.5?stripes:part>5.5?socks:mix(shortColor,cloth.rgb,cloth.a);
      }
      vec2 thread=coord*vec2(2320.,2910.);
      float detail=${derivatives?'1.-smoothstep(.6,2.5,max(fwidth(thread.x),fwidth(thread.y)))':'1.'};
      float loops=sin(thread.y+sin(thread.x)*1.15)*cos(thread.x);
      float fibers=.36*sin(thread.y*2.-thread.x)+.19*cos(thread.x*2.+thread.y*.5);
      float knit=(loops+fibers)*detail*weave*(part==3.||part==4.?0.:.036);
      gl_FragColor=vec4(color*(mat.x+knit)+vec3(mat.y),1.);
    }`);
   gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('3D programı başlatılamadı');
   gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
   const uniform=name=>gl.getUniformLocation(program,name);
   gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
   for(const [name,count,offset]of [['p',3,0],['uv',2,12],['light',3,20]]){
    const a=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,count,gl.FLOAT,false,32,offset)
   }
   const filtering=gl.getExtension('EXT_texture_filter_anisotropic');
   for(let i=0;i<4;i++){
    gl.uniform1i(uniform(['front','back','shortF','shortB'][i]),i);gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.generateMipmap(gl.TEXTURE_2D);
    if(filtering)gl.texParameterf(gl.TEXTURE_2D,filtering.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(filtering.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
   }
   backend={
    texture(i,src){gl.activeTexture(gl.TEXTURE0+i);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.generateMipmap(gl.TEXTURE_2D)},
    draw(colors,weave){
     gl.viewport(0,0,c.width,c.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
     gl.uniform2f(uniform('size'),c.width,c.height);gl.uniform1f(uniform('weave'),weave);
     for(const [k,v]of Object.entries(colors))gl.uniform3f(uniform(k),v[0]/255,v[1]/255,v[2]/255);
     gl.bufferData(gl.ARRAY_BUFFER,points,gl.DYNAMIC_DRAW);gl.drawElements(gl.TRIANGLES,mesh.index.length,gl.UNSIGNED_SHORT,0);
    }};
  }
  function triangles(callback,x,y){
   const a=points,idx=mesh.index;
   for(let n=0;n<idx.length;n+=3){
    const i=8*idx[n],j=8*idx[n+1],k=8*idx[n+2],u=a[i],v=a[i+1],dx=a[j]-u,dy=a[j+1]-v,ex=a[k]-u,ey=a[k+1]-v;
    const det=dx*ey-dy*ex;if(Math.abs(det)<1e-6)continue;
    let x0=x,x1=x,y0=y,y1=y;
    if(x===undefined){
     x0=Math.max(0,Math.ceil(Math.min(u,a[j],a[k])));x1=Math.min(c.width-1,Math.floor(Math.max(u,a[j],a[k])));
     y0=Math.max(0,Math.ceil(Math.min(v,a[j+1],a[k+1])));y1=Math.min(c.height-1,Math.floor(Math.max(v,a[j+1],a[k+1])));
    }
    for(let py=y0;py<=y1;py++)for(let px=x0;px<=x1;px++){
     const r=((px-u)*ey-(py-v)*ex)/det,t=((py-v)*dx-(px-u)*dy)/det,q=1-r-t;
     if(Math.min(r,t,q)<-.00001)continue;
     const z=a[i+2]*q+a[j+2]*r+a[k+2]*t;
     callback(py*c.width+px,z,a[i+3]*q+a[j+3]*r+a[k+3]*t,a[i+4]*q+a[j+4]*r+a[k+4]*t,a[i+7],a[i+5]*q+a[j+5]*r+a[k+5]*t,a[i+6]*q+a[j+6]*r+a[k+6]*t);
    }
   }
  }
  function cpu(colors){
   if(frame?.width!==c.width||frame.height!==c.height){frame=ctx.createImageData(c.width,c.height);depth=new Float32Array(c.width*c.height)}
   frame.data.fill(0);depth.fill(-100);
   triangles((i,z,u,v,key,l,s)=>{
    if(depth[i]>=z)return;depth[i]=z;
    const part=key%8,slot=(key>>3)+(part===5?2:0),src=tex[slot],size=sizes[slot],x=Math.max(0,Math.min(size-1.001,u*size/768-.5)),y=Math.max(0,Math.min(size-1.001,v*size/1024-.5));
    const dx=x-(x|0),dy=y-(y|0),p=((y|0)*size+(x|0))*4;
    const color=part===7?colors.stripes:part===6?colors.socks:part===5&&src[p+3]<128?colors.shortColor:part===1?colors.neck:part===4?colors.trim:part===3?colors.lining:src[p+3]<128?part===2?colors.arm:colors.body:null;
    for(let h=0;h<3;h++){
     const a=p+h,b=a+4*size;
     const value=color?color[h]:(src[a]*(1-dx)+src[a+4]*dx)*(1-dy)+(src[b]*(1-dx)+src[b+4]*dx)*dy;
     frame.data[4*i+h]=value*l+s*255;
    }
    frame.data[4*i+3]=255;
   });
   ctx.putImageData(frame,0,0);
   if(c.width*c.height>2200000)frame=depth=null;
  }
  function draw(view,s,fast,output){
   if(!mesh||mesh.kit&&(!tex[2]||!tex[3])||!tex[0]||!tex[1])return;
   const ratio=Math.min(fast?1:Math.min(2.5,Math.max(devicePixelRatio,1.55)),(gl?1900:fast?480:1450)/Math.max(c.clientWidth,c.clientHeight));
   const w=output?.width||Math.round(c.clientWidth*ratio),h=output?.height||Math.round(c.clientHeight*ratio);if(!w||!h)return;
   if(w!==c.width||h!==c.height){c.width=w;c.height=h}
   const ca=Math.cos(view.angle),sa=Math.sin(view.angle),cb=Math.cos(view.pitch),sb=Math.sin(view.pitch),k=Math.min(w/67,h/(mesh.kit?190:84))*view.zoom;
   const hard=s.light8==='contrast',soft=s.light8==='soft',direction=hard?1:-1;
   const p=mesh.p,a=points,fit=({slim:-.075,loose:.105})[s.fit6]||0;
   for(let ix=0;ix<mesh.n;ix++){
    const i=ix*11,j=ix*8,part=p[i+9],y=p[i+1]+(mesh.kit?51:0),amt=part>=5?0:Math.min(1,Math.max(0,(13-p[i+1])/20));
    const x=p[i]*(1+fit*amt),z=p[i+2]*(1+fit*amt*.72),b=z*ca-x*sa;
    const nz=p[i+5]*ca-p[i+3]*sa,lx=ca*p[i+3]+sa*p[i+5],ly=p[i+4]*cb-sb*nz,lz=cb*nz+p[i+4]*sb;
    const key=Math.max(0,direction*.58*lx+.71*ly+.40*lz),fill=Math.max(0,-direction*.74*lx+.21*ly+.64*lz);
    const rim=Math.max(0,-direction*.81*lx+.34*ly-.44*lz),d=cb*b+sb*y;
    const scale=k*390/(390-d);
    a[j]=w*.5+(x*ca+z*sa)*scale;a[j+1]=h*.495-(cb*y-sb*b)*scale;a[j+2]=d;a[j+3]=p[i+6];a[j+4]=p[i+7];
    const ax=Math.abs(x),height=p[i+1];
    const underarm=Math.max(0,1-Math.abs(height-13)/12)*Math.max(0,1-Math.abs(ax-17.2)/6.2);
    const underside=Math.max(0,-ly),grazing=Math.max(0,1-lz);
    const ambient=soft?.54:hard?.20:.34;
    const diffuse=ambient+(soft?.47:hard?1.03:.77)*key+(soft?.42:hard?.19:.36)*fill+.23*rim**3;
    const occlusion=(1-.29*underarm)*(1-.29*underside);
    const detail=part<5?Math.max(-.35,Math.min(.17,p[i+10])):0;
    const inside=part===3?.40:lz<-.05?.49:1;
    a[j+5]=Math.sqrt(diffuse)*occlusion*inside*(1+detail);
    // Grazing fibres give polyester a broad sheen. Leave the inside matte.
    const sheen=(soft?.035:hard?.10:.067)*grazing**2*(.32+.68*rim);
    const gloss=.036*Math.max(0,direction*.31*lx+.39*ly+.87*lz)**18;
    a[j+6]=inside===1?(.004+sheen+gloss)*occlusion:0;
    a[j+7]=8*p[i+8]+part;
   }
   const colors={socks:hex(s.sockBase||s.base),stripes:hex(s.sockTrim||s.collar),shortColor:hex(s.shortsBase||s.base),trim:[227,222,201],neck:hex(s.collar),lining:hex(s.liningColor),body:hex(s.base),arm:hex(s.sleeve)};
   if(view.focus){
    const f=view.focus;
    let closest=Infinity,center=0;
    for(let j=0;j<a.length;j+=8){
     const key=a[j+7];
     if((key>=8)!==(f.face==='back')||key%8!==f.part)continue;
     const d=(a[j+3]-f.x)**2+(a[j+4]-f.y)**2;
     if(d<closest){closest=d;center=j}
    }
    const dx=w*.5-a[center],dy=h*.5-a[center+1];
    for(let j=0;j<a.length;j+=8){a[j]+=dx;a[j+1]+=dy}
   }
   if(gl)backend.draw(colors,(s.fabricWeaveStrength??60)/70*Math.min(1,Math.max(0,(k-6)/10)));else cpu(colors);
  }
  return {draw,gpu:!!gl,hd:gl?(gl.getParameter(gl.MAX_TEXTURE_SIZE)>=2048?2048:1024):1536,
   release(){
    tex=[];depth=frame=points=mesh=null;c.width=c.height=1;
    if(gl)for(let i=0;i<4;i++){
     gl.activeTexture(gl.TEXTURE0+i);
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
     gl.generateMipmap(gl.TEXTURE_2D);
    }
   },block(m){mesh=m;points=new Float32Array(m.n*8);if(gl)gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.index,gl.STATIC_DRAW)},
   texture(i,source){const size=sizes[i]=source.width||1024;tex[i]=gl?true:source.getContext('2d').getImageData(0,0,size,size).data;if(gl)backend.texture(i,source)},
   pick(x,y){if(!points)return null;let result=null,best=-Infinity;
    triangles((_,z,u,v,key)=>{if(z<=best)return;best=z;result=key%8===1||key%8>=3?null:{x:u,y:v,face:key>=8?'back':'front'}},x*c.width/c.clientWidth,y*c.height/c.clientHeight);return result}
  };
 }
 return {load,create};
})();
