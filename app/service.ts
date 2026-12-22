import {lessons,tasks} from './course'
export type Store={all:(sql:string,...args:any[])=>Promise<any[]>,run:(sql:string,...args:any[])=>Promise<number>}
export type Identity={owner:string,admin:boolean,global:boolean,mode:'family'|'standalone'}
export const validName=(v:any)=>typeof v==='string' && /^[а-яёa-z0-9 _-]{2,22}$/iu.test(v)&&v.trim().length>=2
export async function service(db:Store,id:Identity,b:any){
 const {mode,admin,owner,global}=id
 const {act,pupil,lesson,name,avatar}=b
 const scope=global?'1=1':'owner=?',args=global?[]:[owner]
 const bad={error:'Проверь данные и попробуй снова.'}
 if(act==='load'){
 const pupils=await db.all('SELECT id,name,avatar,assigned,(owner=?) AS own FROM pupils WHERE '+scope+' ORDER BY created',owner,...args)
 const stats=await db.all('SELECT * FROM study WHERE pupil IN (SELECT id FROM pupils WHERE '+scope+') ORDER BY updated DESC',...args)
 return {pupils,stats,admin,mode}
 }
 if(act==='new'||act==='edit'){
 if(!validName(name)||!Number.isInteger(avatar)||avatar<0||avatar>5)return {error:'Используй от 2 до 22 букв или цифр для имени.'}
 if(act==='new'){
 if(!admin)return bad
 const key=crypto.randomUUID()
 await db.run('INSERT INTO pupils(id,owner,name,avatar,created) VALUES(?,?,?,?,?)',key,owner,name.trim(),avatar,Date.now())
 return {key}
 }
 }
 if(typeof pupil!=='string'||!(await db.all('SELECT id FROM pupils WHERE id=? AND '+scope,pupil,...args)).length)return {error:'Нет доступа к профилю.'}
 if(act==='edit'){
 await db.run('UPDATE pupils SET name=?,avatar=? WHERE id=?',name.trim(),avatar,pupil)
 return {ok:true}
 }
 const item=lessons.find(x=>x.id===lesson)
 if(act==='assign'&&admin&&(item||lesson==='')){
 await db.run('UPDATE pupils SET assigned=? WHERE id=?',lesson,pupil)
 return {ok:true}
 }
 if(!item||act!=='answer')return bad
 if(global&&!(await db.all('SELECT id FROM pupils WHERE id=? AND owner=?',pupil,owner)).length)return bad
 const q=tasks(item)
 const [row]=await db.all('SELECT * FROM study WHERE pupil=? AND lesson=?',pupil,lesson)
 const conflict={error:'На другом устройстве уже есть изменения. Обнови страницу, чтобы продолжить.'}
 if((row?.version||0)!==b.version)return conflict
 const i=row?.step||0
 if(typeof b.answer!=='string'||b.answer.length>250)return bad
 const ok=b.answer===q[i].choices[0], done=ok&&i===q.length-1
 const errors=(row?.errors||0)+(ok?0:1),correct=Math.max(0,q.length-errors)
 const best=done?Math.max(row?.best||0,correct):row?.best||0
 const miss=[...new Set([...(row?.miss||'').split(',').filter(Boolean),...(!ok?[String(i)]:[])])].filter(n=>+n!==i||!ok||errors>0).join(',')
 const data=[done?0:i+(ok?1:0),done?0:errors,best,(row?.runs||0)+(done?1:0),Date.now(),miss,b.version+1,pupil,lesson]
 const n=row?await db.run('UPDATE study SET step=?,errors=?,best=?,runs=?,updated=?,miss=?,version=? WHERE pupil=? AND lesson=? AND version=?',...data,b.version):await db.run('INSERT OR IGNORE INTO study(step,errors,best,runs,updated,miss,version,pupil,lesson) VALUES (?,?,?,?,?,?,?,?,?)',...data)
 if(!n)return conflict
 if(done)await db.run("UPDATE pupils SET assigned='' WHERE id=? AND assigned=?",pupil,lesson)
 return {ok,done,score:correct,stat:{step:data[0],errors:data[1],best,runs:data[3],updated:data[4],miss,version:data[6],pupil,lesson}}
}
