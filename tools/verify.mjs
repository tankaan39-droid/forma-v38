import {createHash} from 'node:crypto'
import {readFile, readdir, lstat} from 'node:fs/promises'
import {gunzipSync} from 'node:zlib'
import {join, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'

export const root = fileURLToPath(new URL('../', import.meta.url))
const manifest = JSON.parse(await readFile(join(root,'v38.json'),'utf8'))
const digest = data => createHash('sha256').update(data).digest('hex')
export const names = Object.keys(manifest.files)

export async function verify(studio) {
  const assetDir = join(root,'public/studio')
  const expected = names.filter(n => n.startsWith('public/studio/')).map(n=>n.slice(14)).sort()
  assert.deepEqual((await readdir(assetDir)).sort(), expected, 'Unexpected or missing asset')
  for (const [file,hash] of Object.entries(manifest.files)) {
    assert.match(file,/^(?:public\/studio|tests)\/[a-z0-9.-]+$/)
    const path = join(root,file)
    assert((await lstat(path)).isFile(), 'Expected a regular file')
    const data = await readFile(path)
    assert.equal(digest(data),hash,'Changed V38 source '+file)
    if (studio) {
      const source = await readFile(join(studio, manifest.extract[file] ?? file))
      if (manifest.extract[file]) assert(source.includes(data),'Missing fragment '+file)
      else assert.equal(digest(source),hash,'Upstream mismatch '+file)
    }
    if (!file.endsWith('.bin')) continue
    const raw = gunzipSync(data, {maxOutputLength: 2*1024*1024})
    const n = raw.readUInt32LE(0)
    assert.equal(n,35322)
    assert.equal(raw.length,4+22*n+68188*6)
    for (let i=26;i<raw.length;i+=2) {
      const word = (raw.readUInt16LE(i)+raw.readUInt16LE(i-22))&65535
      raw.writeUInt16LE(word,i)
      if (i>=4+22*n) assert(word<n,'Invalid triangle index')
    }
  }
  if (studio) {
    const html=await readFile(join(studio,'public/studio/index.html'),'utf8')
    for(const filename of expected.filter(f=>f.endsWith('.js') && f!=='hex.js'))
      assert(html.includes('src="'+filename), 'Unlinked Studio module '+filename)
    const ui=await readFile(join(studio,'public/studio/fit6.js'),'utf8')
    for(const call of ['FitView.create(','FitView.load(','tailorBlock(','completeKit(','engine.texture(','engine.draw('])
      assert(ui.includes(call),'Studio no longer calls '+call)
  }
  console.log('Verified 14 complete V38 files and one exact helper'+(studio?' against Studio source':' against manifest'))
}

if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) await verify(process.argv[2])
