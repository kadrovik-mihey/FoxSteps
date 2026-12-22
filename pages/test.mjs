import {build} from 'esbuild'
import {strict as assert} from 'node:assert'
import {readFileSync,existsSync} from 'node:fs'
const html=readFileSync('docs/index.html','utf8'),css=readFileSync('docs/style.css','utf8')
for(const x of [...html.matchAll(/(?:src|href)="([^"]+)"/g),...css.matchAll(/url\(([^)]+)\)/g)]){
 if(x[1].includes('data:'))continue
 assert.ok(x[1].startsWith('./')&&existsSync('docs/'+x[1]),x[1])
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
