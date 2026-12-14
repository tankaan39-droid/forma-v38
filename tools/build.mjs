import {readFile,writeFile,mkdir,copyFile} from 'node:fs/promises'
import {join} from 'node:path'
import {root,verify,names} from './verify.mjs'

await verify()
const dist=join(root,'dist')
await mkdir(dist,{recursive:true})
const files=names.filter(f=>f.endsWith('.js'))
const source=[]
for(const filename of files) {
  source.push('// V38 / '+filename+'\n'+await readFile(join(root,filename),'utf8'))
}
const adapter=await readFile(join(root,'tools/adapter.inc'),'utf8')
// Keep V38 classic scripts private to this ECMAScript module.
// Its relative fetch originally resolved against the editor document.
const prelude = `// FORMA V38 · Copyright 2026 tankaan39-droid\n// SPDX-License-Identifier: Apache-2.0\nconst window = Object.create(null)
const module = undefined
const fetch = name => {
  if(!['fit6-crew.bin?v=7','fit6-v.bin?v=7'].includes(name)) throw new Error('Unknown V38 block')
  return globalThis.fetch(new URL(name,import.meta.url))
}
`
await writeFile(join(dist,'forma.mjs'),[prelude,...source,adapter].join('\n;\n'))
for(const file of ['fit6-crew.bin','fit6-v.bin'])
  await copyFile(join(root,'public/studio',file),join(dist,file))
await copyFile(join(root,'tools/forma.d.mts'),join(dist,'forma.d.mts'))
console.log('Built dist/forma.mjs with the original two FORMA V38 blocks')
