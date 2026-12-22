import {backend} from './server.mjs'
import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const dir=mkdtempSync(join(tmpdir(),'fox-test-')),path=dir+'/test.db'
let app=backend(path)
const call=(token,act,fields={})=>app.request({act,...fields},token,'local')
try{
 const pass=await app.init()
 const {session:admin}=await call('','login',{login:'admin',password:pass})
 assert.ok(admin)
 const one={login:'fox01',password:randomUUID(),name:'Тест 1',avatar:2}
 const two={login:'fox02',password:randomUUID(),name:'Тест 2',avatar:4}
 assert.ok((await call('','signup',one)).error)
 await call(admin,'toggle',{open:true})
 const {session:a,key:pupil}=await call('','signup',one)
 const {session:b}=await call('','signup',two)
 assert.ok(a&&b&&pupil)
 assert.ok((await call(b,'answer',{pupil,lesson:'0-0',answer:'кот',version:0})).error)
 assert.ok((await call(b,'assign',{pupil,lesson:'0-0'})).error)
 assert.ok((await call(a,'toggle',{open:false})).error)
 assert.equal((await call(admin,'load')).pupils.length,3)
 await call(admin,'assign',{pupil,lesson:'0-0'})
 assert.equal((await call(a,'load')).pupils[0].assigned,'0-0')
 const answer=(token,version,v)=>call(token,'answer',{lesson:'0-0',pupil,version,answer:v})
 assert.equal((await answer(a,0,'шляпа')).ok,false)
 assert.ok((await answer(a,1,'кот')).ok)
 assert.ok((await answer(a,1,'кот')).error)
 assert.equal((await call(b,'load')).stats.length,0)
 assert.equal((await call(b,'load')).pupils.length,1)
 await call(a,'logout');assert.equal((await call(a,'load')).signin,true)
 app.close();app=backend(path)
 const {session:newA}=await call('','login',one)
 let info=await call(newA,'load')
 assert.equal(info.stats[0].step,1)
 assert.equal(info.stats[0].miss,'0')
 let version=2,res
 for(const value of ['hat','летучая мышь','mat','крыса','a','A cat']){res=await answer(newA,version++,value);assert.equal(res.ok,true)}
 assert.equal(res.done,true);assert.equal(res.score,6)
 info=await call(admin,'load')
 assert.equal(info.pupils.find(p=>p.id===pupil).assigned,'')
 assert.equal(info.stats[0].runs,1)
 console.log('OK: регистрация, права, сохранение, назначение, завершение и повторный вход.')
}finally{app.close();rmSync(dir,{recursive:true})}
