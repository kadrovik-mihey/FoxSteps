import {lessons,tasks} from '../app/course'

const storageKey='FoxSteps.pages.profiles.v1'
const find=(id:string)=>lessons.find(l=>l.id===id)
type Profile={id:string,name:string,avatar:number,assigned:string}
type Result={pupil:string,lesson:string,step:number,errors:number,best:number,runs:number,updated:number,miss:string,version:number}
type Device={pupils:Profile[],stats:Result[]}
const valid=(v:unknown)=>typeof v==='string'&&/^[а-яёa-z0-9 _-]{2,22}$/iu.test(v)&&v.trim().length>=2
const int=(v:number,max=1e9)=>Number.isInteger(v)&&v>=0&&v<=max

function read():Device{
  try {
    const raw=localStorage.getItem(storageKey)
    return raw?JSON.parse(raw):{pupils:[],stats:[]}
  } catch {throw Error('Не удалось открыть профили. Проверь доступ к хранилищу браузера.')}
}
function save(db:Device){
  try{localStorage.setItem(storageKey,JSON.stringify(db))}
  catch{throw Error('Не удалось сохранить ответ. Освободи место в браузере или разреши хранение данных сайта.')}
}
export async function deviceApi(act:string,b:any={}):Promise<any>{
  const db=read()
  if(act==='load')return {...db,mode:'device',admin:true}
  const p=db.pupils.find(x=>x.id===b.pupil)
  if(act==='new'||act==='edit'){
    if(!valid(b.name)||!int(b.avatar,5))throw Error('Введи ник из 2–22 букв или цифр.')
    const name=b.name.trim(),avatar=b.avatar
    if(act==='new'){
      const id=crypto.randomUUID()
      db.pupils.push({id,name,avatar,assigned:''});save(db)
      return {key:id}
    }
    if(p){Object.assign(p,{name,avatar});save(db);return {ok:true}}
  }
  if(!p)throw Error('Профиль не найден. Обнови страницу.')
  const l=find(b.lesson)
  if(act==='assign'&&(l||b.lesson==='')){
    p.assigned=b.lesson;save(db);return {ok:true}
  }
  if(act!=='answer'||!l)throw Error('Урок не найден.')
  const row=db.stats.find(x=>x.lesson===l.id&&x.pupil===p.id)
  if((row?.version||0)!==b.version)throw Error('В другой вкладке есть новые ответы. Обнови страницу.')
  const q=tasks(l), i=row?.step||0, ok=b.answer===q[i].choices[0], done=ok&&i===q.length-1
  const errors=(row?.errors||0)+(ok?0:1), score=Math.max(0,q.length-errors)
  const miss=new Set(row?.miss.split(',').filter(Boolean))
  if(!ok)miss.add(String(i))
  else if(!errors)miss.delete(String(i))
  const stat:Result={pupil:p.id,lesson:l.id,step:done?0:i+Number(ok),errors:done?0:errors,
    best:done?Math.max(score,row?.best||0):row?.best||0,runs:(row?.runs||0)+Number(done),
    updated:Date.now(),miss:[...miss].join(','),version:b.version+1}
  db.stats=[stat,...db.stats.filter(x=>x!==row)]
  if(done&&p.assigned===l.id)p.assigned=''
  save(db)
  return {stat,ok,done,score}
}

export function exportProfile(id:string){
  const db=read(),profile=db.pupils.find(p=>p.id===id)
  if(!profile)throw Error('Сначала создай профиль.')
  const file=JSON.stringify({format:'foxsteps-1',profile,stats:db.stats.filter(s=>s.pupil===id)})
  const href=URL.createObjectURL(new Blob([file],{type:'application/json'}))
  const link=document.createElement('a');link.href=href;link.download='FoxSteps-'+new Date().toISOString().slice(0,10)+'.json'
  document.body.append(link);link.click();link.remove()
  setTimeout(()=>URL.revokeObjectURL(href),30000)
}
export async function importProfile(file:File){
  const invalid=Error('Выбери файл профиля .json, сохранённый в FoxSteps.')
  if(!file||file.size>150000)throw invalid
  let data
  try{data=JSON.parse(await file.text())}catch{throw invalid}
  const p=data?.profile
  if(data?.format!=='foxsteps-1'||!p||!valid(p.name)||!int(p.avatar,5)||!Array.isArray(data.stats)||data.stats.length>lessons.length)throw invalid
  const db=read(),id=crypto.randomUUID(),seen=new Set()
  const stats=data.stats.map((s:Result)=>{
    const l=find(s?.lesson)
    if(!l||seen.has(l.id))throw invalid
    seen.add(l.id)
    const n=tasks(l).length
    const {lesson,step,errors,best,runs,updated,miss,version}=s
    if(!int(step,n-1)||!int(errors)||!int(best,n)||!int(runs)||!int(updated,8640000000000000)||!int(version)||typeof miss!=='string'||(miss!==''&&!miss.split(',').every(i=>/^\d$/.test(i)&&+i<n)))throw invalid
    return {pupil:id,lesson,step,errors,best,runs,updated,miss,version}
  })
  let name=p.name.trim(),i=1
  while(db.pupils.some(x=>x.name===name))name=p.name.trim().slice(0,16)+' '+(++i)
  db.pupils.push({id,name,avatar:p.avatar,assigned:find(p.assigned)?.id||''})
  db.stats.push(...stats);db.stats.sort((a,b)=>b.updated-a.updated)
  save(db)
  return id
}
