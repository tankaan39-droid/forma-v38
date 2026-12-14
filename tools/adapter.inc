// Distribution adapter. Rendering, tailoring and hit testing are V38 functions.
const necklines=Object.freeze(['crew','v','notch','overlap','lace','polo','open-polo','zip-polo','henley','mandarin'])
const {FitView}=window
async function garment(style='crew',bands=null) {
  if(!necklines.includes(style)) throw new RangeError('Unknown neckline')
  if(bands!==null && !['plain','single','double'].includes(bands)) throw new RangeError('Unknown sock bands')
  const block=await FitView.load(['v','overlap','lace','open-polo','notch'].includes(style)?'v':'crew')
  const shirt=tailorBlock(block,style)
  return bands===null?shirt:completeKit(shirt,bands)
}

// Match the square texture staging in public/studio/fit6.js.
function sheet(source, size=1024) {
  if(![512,1024,2048].includes(size))throw new RangeError('Use 512, 1024 or 2048')
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  const g=canvas.getContext('2d')
  g.imageSmoothingQuality='high'
  g.drawImage(source,0,0,size,size)
  return canvas
}
export {
  FitView, tailorBlock, completeKit, garment, sheet, necklines,
  PATTERNS, PATTERN_GROUPS, patternMask, ArtworkCore, BackPanel, LogoAlignment,
  ReadabilityCore, FabricSurface, ExportCore
}
