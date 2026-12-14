export type Style='crew'|'v'|'notch'|'overlap'|'lace'|'polo'|'open-polo'|'zip-polo'|'henley'|'mandarin'
export type Bands='plain'|'single'|'double'
export type Face='front'|'back'
export interface Block {n:number; p:Float32Array; index:Uint16Array; kit?:boolean}
export interface Look {
  base:string; collar:string; liningColor:string; sleeve:string
  shortsBase?:string; sockBase?:string; sockTrim?:string
  fit6?:'regular'|'slim'|'loose'; light8?:'soft'|'studio'|'contrast'; fabricWeaveStrength?:number
}
export interface View {
  angle:number; zoom:number; pitch:number
  focus?:{x:number;y:number;face:Face;part:number}
}
export interface Hit {x:number;y:number;face:Face}
export interface Renderer {
  readonly gpu:boolean; readonly hd:number
  texture(slot:0|1|2|3, source:HTMLCanvasElement):void
  block(block:Block):void
  draw(view:View,look:Look,fast?:boolean,output?:{width:number;height:number}):void
  pick(x:number,y:number):Hit|null
  release():void
}
export const FitView:{load(block:'crew'|'v'):Promise<Block>;create(canvas:HTMLCanvasElement):Renderer}
export const necklines:readonly Style[]
export function tailorBlock(base:Block,style:Style):Block
export function completeKit(base:Block,bands:Bands):Block
export function garment(style?:Style,bands?:Bands|null):Promise<Block>
export function sheet(source:CanvasImageSource,size?:512|1024|2048):HTMLCanvasElement
export const PATTERNS:readonly {id:string;name:string;group:string}[]
export const PATTERN_GROUPS:readonly string[]
export function patternMask(id:string,x:number,y:number,scale:number):boolean
export interface Box {top:number;bottom:number;left:number;right:number;cx:number;cy:number;width:number;height:number}
export interface Mark {x:number;y:number;width:number;rotation?:number}
export interface Metrics {aspect?:number;left?:number;right?:number;top?:number;bottom?:number;mask?:Uint8Array;rows?:number;cols?:number}
export const LogoAlignment:{
  box(mark:Mark,metrics?:Metrics):Box
  contains(mark:Mark,metrics:Metrics,x:number,y:number,padding?:number):boolean
  align(mark:Mark,metrics:Metrics,other:Mark,reference:Metrics,action:'height'|'width'|'top'|'bottom'|'middle'|'mirror',centerX?:number):Mark
  snap(moving:{box:Box},targets:{id?:string;box:Box}[],threshold:number,centerX?:number):{dx:number;dy:number;guides:unknown[]}
}
export const FabricSurface:{modes:Record<string,string>;create(mode:string,amount?:number,footprint?:number):null|((x:number,y:number)=>number)}
export const ArtworkCore:{
  faceKey(product:string,side:Face):string
  ids(state:object,product:string,side:Face):string[]
  order(state:object,product:string,side:Face):string[]
  sort<T>(items:T[],order:string[],idOf?:(item:T)=>string):T[]
  move(order:string[],id:string,delta:number):string[]|null
}
type Region={mode:string;color:string;left:number;right:number;top:number;bottom:number}
export const BackPanel:{
  modes:Record<string,string>
  geometry(options:object,measure?:(role:string)=>object|null):Region|null
  regions(options:object,measure?:(role:string)=>object|null):Region[]
  contains(region:Region,x:number,y:number):boolean
  coverage(region:Region,x:number,y:number,footprint?:number):number
  freeze(options:object,measure?:(role:string)=>object|null):boolean
  fit(area:object):object
  propose(options:object,role:string,color:string,measure?:(role:string)=>object|null):object|null
  measure(options:object,context:CanvasRenderingContext2D):(role:string)=>object|null
}
export const ReadabilityCore:{
  analyze(settings:{background:ImageData;mask:ImageData;color:string;outlineColor?:string;outline?:number;bounds?:Partial<Box>;threshold?:number;shadeWithMask?:boolean}):{available:boolean;samples:number;warning?:boolean;weakPercent?:number;recommendations?:object[]}
  luminance(color:number[]):number
  ratio(a:number,b:number):number
}
export const ExportCore:{
  dimensions(width:1536|3072,both?:boolean,transparent?:boolean):{width:number;height:number;faceWidth:number;faceHeight:number;gap:number;top:number;bottom:number}
  resolutionIssues(state:object,product:string,sides:Face[],width:number,imageFor:(src:string)=>HTMLImageElement):string[]
}
