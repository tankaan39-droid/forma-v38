// Call with an existing canvas plus your own front and back artwork canvases.
// The same raw FitView methods are used by the V38 site.
import {FitView,garment,sheet} from '../dist/forma.mjs'
export async function mountShirt(target,front,back,style='crew') {
  const mesh=await garment(style)
  const renderer=FitView.create(target)
  renderer.block(mesh)
  renderer.texture(0,sheet(front))
  renderer.texture(1,sheet(back))
  const look={base:'#153f38',collar:'#d4ed99',liningColor:'#101d3a',sleeve:'#153f38',fit6:'regular',light8:'studio'}
  const draw=(angle=0)=>renderer.draw({angle,pitch:0,zoom:1},look,false)
  draw()
  return {draw,pick:(x,y)=>renderer.pick(x,y),release:()=>renderer.release()}
}
