import {PATTERNS,necklines,LogoAlignment,ExportCore} from '../dist/forma.mjs'
console.log(PATTERNS.length+' original FORMA patterns, '+necklines.length+' collar options')
console.log('Rotated crest',LogoAlignment.box({x:408,y:260,width:96,rotation:15},{aspect:1.15}))
console.log('Transparent output',ExportCore.dimensions(3072,false,true))
