import {build} from 'esbuild'
import {strict as assert} from 'node:assert'
import {readFileSync,existsSync} from 'node:fs'
const html=readFileSync('docs/index.html','utf8'),css=readFileSync('docs/style.css','utf8')
for(const x of [...html.matchAll(/(?:src|href)="([^"]+)"/g),...css.matchAll(/url\(([^)]+)\)/g)]){
 if(x[1].includes('data:'))continue
 assert.ok(x[1].startsWith('./')&&existsSync('docs/'+x[1].split('?')[0]),x[1])
}
assert.ok(!readFileSync('docs/app.js','utf8').includes('/api/study'))
const bundle=await build({stdin:{contents:"export * from './pages/device';export * from './app/course'",resolveDir:process.cwd()},write:false,bundle:true,format:'esm',platform:'node'})
const {lessons,tasks,deviceApi:api,importProfile}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'))
const store=new Map()
Object.defineProperty(globalThis,'localStorage',{value:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}})
const {key:pupil}=await api('new',{name:'Fox',avatar:2})
const {key:other}=await api('new',{name:'Fox2',avatar:1})
await api('assign',{pupil,lesson:'0-0'})
let count=0
for(const l of lessons){
 const q=tasks(l)
 for(const [version,item] of q.entries()){
  const res=await api('answer',{pupil,lesson:l.id,version,answer:item.choices[0]})
  assert.equal(res.done,version===q.length-1)
  assert.ok(res.ok);count++
 }
}
const {pupils,stats}=await api('load')
assert.equal(pupils[0].assigned,'')
assert.equal(stats.filter(s=>s.pupil===other).length,0)
assert.equal(stats.length,51)
const backup=new Blob([JSON.stringify({format:'foxsteps-1',profile:pupils[0],stats})])
store.clear()
const restored=await importProfile(backup)
assert.equal((await api('load')).stats.filter(s=>s.pupil===restored&&s.runs===1).length,51)
await assert.rejects(importProfile(new Blob(['{}'])))
console.log('OK: assets, two profiles, '+count+' questions, assignment, transfer, validation')

// Every spoken word, alphabet example, phrase and story has two recordings.
const index=JSON.parse(readFileSync('app/heart-index.json','utf8'))
const phrases=new Set(lessons.flatMap(l=>[l.en,...l.words.map(w=>w[0]),...tasks(l).map(t=>t.audio).filter(Boolean)]))
for(const v of [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ',...'apple ball cat dog egg fish green hat ice jump kite lion milk nose orange pen queen red sun ten umbrella vet water box yellow zoo'.split(' ')])phrases.add(v)
const packs=new Map()
for(const phrase of phrases){
  assert.ok(index[phrase],phrase)
  const [name,a,b,c]=index[phrase]
  if(!packs.has(name))packs.set(name,readFileSync('docs/heart/'+name+'.bin'))
  const bytes=packs.get(name)
  assert.ok(a>=0&&a<b&&b<c&&c<=bytes.length,phrase)
  assert.ok(c-b>b-a,phrase+' slow duration')
  // 48 kbps, MPEG-2 Layer III, 24 kHz. Each frame has 144 bytes.
  for(const [from,to] of [[a,b],[b,c]]){
    assert.equal((to-from)%144,0)
    for(let i=from;i<to;i+=144)assert.equal(bytes.readUInt16BE(i)&0xfffe,0xfff2,phrase)
  }
}
assert.ok(!readFileSync('docs/app.js','utf8').includes('speechSynthesis'))
const player=await build({entryPoints:['app/heart.ts'],write:false,bundle:true,format:'esm',platform:'browser'})
const {speak,stopVoice}=await import('data:text/javascript;base64,'+Buffer.from(player.outputFiles[0].contents).toString('base64'))
const history=[]
globalThis.window={AudioContext:class{
  async resume(){}
  async decodeAudioData(bytes){return bytes.byteLength}
  createBufferSource(){return {connect(){},disconnect(){},start(){history.push(this.buffer)},stop(){history.push('stop')}}}
},dispatchEvent(){throw Error('Playback failed')}}
globalThis.fetch=async url=>new Response(readFileSync('docs/'+url))
await Promise.all([speak('cat'),speak('cat',true)])
await speak('hat')
stopVoice()
assert.deepEqual(history,[index.cat[3]-index.cat[2],'stop',index.hat[2]-index.hat[1],'stop'])
console.log('OK: Heart, '+phrases.size+' phrases, both speeds, no overlapping audio')
