'use client'
import React,{useEffect,useState} from 'react'
import {BookOpen,Home,Gamepad2,Star,Play,BookMarked,ChartNoAxesColumn,Check,X,UserRound,Volume2,Search,Settings2,Lightbulb,GraduationCap,ChevronDown,Headphones,Turtle,LogOut,Plus,Layers} from 'lucide-react'
import {lessons,units,part,tag,labels,words,tasks,sections,type Lesson} from './course'
import {speak,stopVoice} from './heart'
import {deviceApi,exportProfile,importProfile} from '../pages/device'
const onDevice=process.env.NEXT_PUBLIC_FOX_PAGES==='1'
const nav=['Главная','Учебник','Словарь','Игры','Прогресс']
const icons=[Home,BookOpen,BookMarked,Gamepad2,ChartNoAxesColumn]
const avatars=['🦊','🐼','🐰','🐶','🐱','🐸']
type P={own?:number,id:string,name:string,avatar:number,assigned:string}
type S={lesson:string,pupil:string,step:number,runs:number,best:number,updated:number,version:number,errors:number,miss:string}
type Data={pupils:P[],stats:S[],admin:boolean,mode:string,signin?:boolean,registration?:boolean}
const empty:Data={pupils:[],stats:[],admin:false,mode:''}
const get=(id:string)=>lessons.find(x=>x.id===id)!
const group=(u:number)=>lessons.filter(l=>l.u===u)
const shuffle=<T,>(src:T[],seed=Date.now())=>{const a=src.slice();for(let i=a.length-1;i>0;i--){seed=(seed*1664525+1013904223)>>>0;const j=seed%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function Art({i}:{i:number}){return <span aria-hidden className="art" style={{backgroundPosition:(i%4)*100/3+'% '+Math.floor(i/4)*100/3+'%'}}/>}
function Track({value}:{value:number}){return <div className="track"><span style={{width:value*100+'%'}}/></div>}
function Slow({v,compact=false,hidden=false}:{v:string,compact?:boolean,hidden?:boolean}){
 const label=hidden?'Послушать медленно':'Послушать медленно — '+v
 return <button type="button" className={'voice-slow '+(compact?'compact':'')} title={label} aria-label={label} onClick={e=>speak(v,true,e.currentTarget)}><Turtle size={21}/>{compact?'0,7×':'Медленно'}</button>
}
function Word({en,ru}:{en:string,ru:string}){
 return <div className="word voiced"><button type="button" className="word-main" title={'Послушать '+en} onClick={e=>speak(en,false,e.currentTarget)}><span><b lang="en">{en}</b><small>{ru}</small></span><span className="voice-icon"><Volume2 size={21}/></span></button><Slow v={en} compact/></div>
}
function Listen({v,quiz=false}:{v:string,quiz?:boolean}){
 return <div className="actions voice-actions"><button type="button" className={quiz?'btn':'soft'} onClick={e=>speak(v,false,e.currentTarget)}><Headphones size={20}/>Слушать</button><Slow v={v} hidden/></div>
}
function AudioNotice(){
 const [failed,setFailed]=useState(false)
 useEffect(()=>{
   let timer:ReturnType<typeof setTimeout>
   const warn=()=>{clearTimeout(timer);setFailed(true);timer=setTimeout(()=>setFailed(false),5000)}
   window.addEventListener('fox-audio-error',warn)
   return ()=>{clearTimeout(timer);window.removeEventListener('fox-audio-error',warn)}
 },[])
 return failed?<div className="voice-error" role="alert">Не удалось воспроизвести звук. Проверь интернет и нажми ещё раз.</div>:null
}
async function api(act:string,data:any={}){
 if(process.env.NEXT_PUBLIC_FOX_PAGES==='1')return deviceApi(act,data)
 const r=await fetch('/api/study',{method:'POST',headers:{'content-type':'application/json','x-fox':'1'},body:JSON.stringify({act,...data})})
 if(!r.ok)throw Error('Не удалось связаться с сервером. Проверь подключение.')
 const res:any=await r.json();if(res.error)throw Error(res.error)
 if(act!=='load'&&res.signin)throw Error('Войди заново. Обнови страницу.')
 return res
}
export default function App(){
 const [data,setData]=useState<Data>(empty),[id,setId]=useState(''),[page,setPage]=useState(0),[tab,setTab]=useState(0),[popup,setPop]=useState(''),[u,setU]=useState(0),[lid,setLid]=useState(''),[intro,setIntro]=useState(true),[win,setWin]=useState(-1),[err,setErr]=useState(''),[busy,setBusy]=useState(false),[query,setQ]=useState(''),[av,setAv]=useState(0),[selected,setSelected]=useState(''),[game,setGame]=useState(0),[filter,setFilter]=useState('all')
 const p=data.pupils.find(x=>x.id===id),stats=data.stats.filter(x=>x.pupil===id),stat=(l:Lesson)=>stats.find(x=>x.lesson===l.id),passed=(l:Lesson)=>!!stat(l)?.runs
 const next=get(p?.assigned||'')||get(stats.find(s=>!s.runs||s.step)?.lesson||'')||lessons.find(x=>!passed(x))||lessons[0],earned=stats.reduce((v,s)=>v+(s.runs?1+(s.best>=tasks(get(s.lesson)).length-2?1:0)+(s.best===tasks(get(s.lesson)).length?1:0):0),0)
 const focus=data.pupils.find(x=>x.id===selected)||p||data.pupils[0]
 const active=get(lid)
 function choose(newId:string,d=data){setId(newId);localStorage.setItem(onDevice?'FoxSteps.pages.active':'fox-profile',newId);const s=d.stats.find(z=>z.pupil===newId);setTab(s?part(get(s.lesson).u):0)}
 async function load(key?:string){
 const a=await api('load');const d={...empty,...a};setData(d)
 const last=key||localStorage.getItem(onDevice?'FoxSteps.pages.active':'fox-profile')
 const k=d.pupils.find((x:P)=>x.id===last&&x.own!==0)?.id||d.pupils.find((x:P)=>x.own!==0)?.id||''
 choose(k,d);return k
 }
 useEffect(()=>{load().catch(e=>setErr(e.message))},[])
 function go(n:number){stopVoice();setPage(n);setGame(0);setQ('');setFilter('all');setPop('');setErr('');if(n===1&&tab===0)setTab(1);window.scrollTo(0,0)}
 function pop(n:string){setErr('');setPop(n);if(n==='edit')setAv(focus?.avatar||0);if(n==='new')setAv(0)}
 function register(){if(!data.mode)return;pop(data.signin?'login':'new')}
 function start(l:Lesson){if(busy)return;setLid(l.id);setU(l.u);if(!p){register();return}setIntro(true);setWin(-1);go(5)}
 function showUnit(n:number){setU(n);pop('unit')}
 async function action(fn:()=>Promise<void>){if(busy)return;setBusy(true);setErr('');try{await fn()}catch(e:any){setErr(e.message||'Попробуй ещё раз.')}finally{setBusy(false)}}
 function transfer(){
  return <section className="transfer"><b>Перенос профиля</b>
   <small>Занятия хранятся только в этом браузере. Чтобы продолжить на другом устройстве, сохрани файл и загрузи его там. При загрузке появится отдельный профиль.</small>
   <div className="actions">{p&&<button type="button" className="soft" onClick={()=>action(async()=>exportProfile(id))}>Скачать профиль</button>}
   <label className="soft upload">Загрузить профиль<input aria-label="Загрузить профиль" type="file" accept=".json,application/json" disabled={busy} onChange={e=>{
    const f=e.currentTarget.files?.[0];e.currentTarget.value=''
    if(f)action(async()=>{const key=await importProfile(f);await load(key);setSelected(key);go(4)})
   }}/></label></div>
  </section>
 }
 function form(e:React.FormEvent<HTMLFormElement>){e.preventDefault();const fields=Object.fromEntries(new FormData(e.currentTarget))
 action(async()=>{const r=await api(popup,{...fields,avatar:av,pupil:focus?.id});const key=await load(r.key||id);const pick=get(lid);if(key&&pick&&['new','login','signup'].includes(popup)){setIntro(true);setWin(-1);setU(pick.u);go(5)}else {pop('');if(popup!=='edit')go(0)}})}
 function update(act:string,fields:any){action(async()=>{await api(act,fields);await load(id);if(act==='logout'){setId('');go(0)}})}
 const count=(arr:Lesson[])=>arr.filter(passed).length
 const bar=<div className="switch">{sections.map((s,i)=>page===1&&i===0?null:<button key={i} className={tab===i?'active':''} onClick={()=>{setTab(i);setQ('')}}>{s}</button>)}</div>
 const errBox=err&&<div role="alert" className="error">{err} <button onClick={()=>{setErr('');if(!data.mode)load().catch(e=>setErr(e.message))}}>ОК</button></div>
 const matches=(l:Lesson)=>[l.title,l.code,units[l.u][0],labels[l.u-8]||'',...l.words.flat()].join(' ').toLowerCase().includes(query.toLowerCase().trim())
 const list=lessons.filter(l=>part(l.u)===tab&&(/^\d{1,2}[ab]$/i.test(query.trim())?l.code===query.trim().toLowerCase():matches(l)))
 const entry=(l:Lesson)=><button key={l.id} className="entry" onClick={()=>start(l)}><span className="code">{l.code}</span><span>{l.title}<small>{passed(l)?'Пройдено':stat(l)?.step?'Продолжить · '+stat(l)?.step+' из '+tasks(l).length:l.words.length+' слов · '+tasks(l).length+' заданий'}</small></span>{passed(l)?<Check color="#099b71"/>:<Play size={19}/>}</button>
 function search(placeholder:string){return <label className="search"><Search size={20}/><input aria-label={placeholder} placeholder={placeholder} value={query} onChange={e=>setQ(e.target.value)}/></label>}
 function authBtn(){return <button className="btn" onClick={()=>{setLid('');register()}}>{data.signin?'Войти':'Создать профиль'}</button>}
 const known=new Set(lessons.filter(passed).flatMap(l=>l.words.map(w=>w[0])))
 const trouble=new Set(stats.flatMap(s=>s.miss?s.miss.split(',').map(i=>get(s.lesson).words[+i]?.[0]):[]))
 const dictionary=words.filter(w=>(filter==='all'||(filter==='known'?known:trouble).has(w[0]))&&w.join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 function report(person:P){
 const rows=data.stats.filter(s=>s.pupil===person.id)
 return <><div className="metrics">{[['Уроков пройдено',rows.filter(s=>s.runs).length+' / '+lessons.length],['Слов в пройденных уроках',new Set(rows.filter(s=>s.runs).flatMap(s=>get(s.lesson).words.map(w=>w[0]))).size],['Уроков без ошибок',rows.filter(s=>s.best===tasks(get(s.lesson)).length).length]].map(([k,v])=><div key={k}><b>{v}</b>{k}</div>)}</div>
 {rows.length===0?<p>После первого ответа здесь появятся результаты.</p>:rows.map(s=>{const l=get(s.lesson);const qs=tasks(l)
 return <div key={s.lesson} className="record"><div className="row"><b>{l.title}</b><small>{new Date(s.updated).toLocaleDateString('ru-RU')}</small></div>
 <p>{s.runs?'Лучший результат — '+s.best+' из '+qs.length+' баллов. Пройдено раз — '+s.runs+'. ':''}{s.step||!s.runs?'В работе — '+s.step+' из '+qs.length+' заданий.':''}</p>
 {s.miss&&<p className="amber">Повторить — {s.miss.split(',').map(i=>l.words[+i]?.[0]||qs[+i]?.prompt).join(', ')}</p>}
 {person.id===id&&<button className="link" onClick={()=>start(l)}>{s.step?'Продолжить':'Повторить'}</button>}</div>})}</>
 }
 return <><AudioNotice/><header><div className="wrap top"><button className="logo" onClick={()=>go(0)}><img src={onDevice?'./favicon.svg':'/favicon.svg'} alt=""/>Fox<span>Steps</span></button>
 <nav>{nav.map((n,i)=>{const Icon=icons[i];return <button key={i} className={page===i?'on':''} onClick={()=>go(i)}><Icon/>{n}</button>})}</nav>
 <div className="tools"><button className="stars" title="Мои звёзды" onClick={()=>go(4)}><Star fill="#ffcc3b" color="#f4a617"/>{earned}</button>
 <button className="person" onClick={()=>{setLid('');p?pop('profiles'):register()}}>{p?<><span>{avatars[p.avatar]}</span><b>{p.name}</b><ChevronDown size={16}/></>:<><UserRound size={20}/>{data.signin?'Войти':'Мой профиль'}</>}</button></div>
 </div></header>
 <main className="wrap">{!popup&&errBox}
 {page===0&&<>
 <section className="hero"><div className="badge"><GraduationCap size={20}/>Английский • 4 класс</div>
 <h1>{p?'Привет, '+p.name+'!':'Привет, я Фокси!'}</h1>
 <p>{p?(p.assigned?'Твоё задание — ':'Следующий урок — ')+next.title:'Давай учить английский вместе!'}</p>
 <button className="btn big" disabled={!data.mode} onClick={()=>start(next)}><Play size={20} fill="currentColor"/>{stat(next)?.step?'Продолжить урок':'Начать урок'}</button></section>
 <div className="row heading"><h2>Мои уроки</h2>{bar}</div>
 <section className="grid">{units.map(([name,art],n)=>{
 if(part(n)!==tab)return null
 const arr=group(n),done=count(arr)
 return <button className={'card tone'+(n%8)} key={n} onClick={()=>showUnit(n)}>
 <div className="pic"><span className="chip">{tag(n)}</span><Art i={art}/></div>
 <div className="info"><h3>{name}</h3><div className="row"><Track value={done/arr.length}/><small>{done} из {arr.length}</small></div></div></button>})}</section>
 {!tab&&<section className="banner"><BookOpen/><div><h3>Spotlight 4</h3>Открой школьную тему по номеру урока.</div><button className="soft" onClick={()=>go(1)}>К учебнику</button></section>}
 </>}
 {page===1&&<><div className="row heading"><h2>Учебник Spotlight 4</h2>{bar}</div><p>Тренажёры по темам учебника. Выбери часть и найди номер урока, например 1a или 9a.</p>
 {search('Номер урока, тема или слово')}
 {!list.length&&<p>В этой части ничего не нашлось. Проверь другую часть.</p>}
 <div className="books">{units.map(([name,a],n)=>list.some(l=>l.u===n)?<section className="panel" key={n}><div className="unitHead"><Art i={a}/><div><small>{tag(n)} · {labels[n-8]}</small><h3>{name}</h3></div></div>{list.filter(l=>l.u===n).map(entry)}</section>:null)}</div></>}
 {page===2&&<><div className="row heading"><h2>Словарь</h2><select value={filter} onChange={e=>setFilter(e.target.value)} aria-label="Список слов"><option value="all">Все слова</option><option value="known">Из пройденных уроков</option><option value="miss">Повторить</option></select></div>
 {search('Искать по-русски или по-английски')}<div className="dictionary">{dictionary.map(([en,ru])=><Word key={en} en={en} ru={ru}/>)}</div>{!dictionary.length&&<p>Здесь пока нет слов. Попробуй другой фильтр.</p>}</>}
 {page===3&&(game?<Games kind={game} quit={()=>setGame(0)}/>:<><h2>Игры со словами</h2><p>Здесь можно тренироваться без оценок. Игры не влияют на результаты уроков.</p><div className="books">{['Найди пару','Угадай на слух'].map((t,i)=><button className={'card tone'+(i+3)} key={t} onClick={()=>setGame(i+1)}><div className="pic"><Art i={i?1:14}/></div><div className="info"><h3>{t}</h3>{i?'Послушай слово и найди перевод.':'Соедини английские слова с переводом.'}</div></button>)}</div></>)}
 {page===4&&<><div className="row heading"><h2>Мой прогресс</h2>{data.admin&&<button className="soft" onClick={()=>{setSelected(id);go(6)}}><Settings2/>Управление</button>}</div>
 {p?<><p>За пройденный урок даётся звезда. За одну или две ошибки получишь две звезды, а за урок без ошибок — три.</p>{report(p)}</>:<div className="panel"><p>{onDevice?'Создай профиль в этом браузере или загрузи его с другого устройства.':'Создай профиль, чтобы сохранять ответы и возвращаться к урокам с любого устройства.'}</p>{authBtn()}</div>}{onDevice&&<section className="panel">{transfer()}</section>}</>}
 {page===6&&data.admin&&<><div className="row heading"><h2>{onDevice?'Профили на устройстве':'Панель управления'}</h2><button className="soft" onClick={()=>{setLid('');pop('new')}}><Plus/>Добавить ученика</button></div>
 {data.mode==='standalone'&&<div className="row panel"><b>Регистрация по логину и паролю</b><button className="soft" onClick={()=>update('toggle',{open:!data.registration})}>{data.registration?'Закрыть регистрацию':'Открыть регистрацию'}</button></div>}
 {focus&&<><div className="panel"><div className="row"><label>Ученик<select value={focus.id} onChange={e=>setSelected(e.target.value)}>{data.pupils.map((x,i)=><option value={x.id} key={x.id}>{avatars[x.avatar]} {x.name} · № {i+1}</option>)}</select></label><button className="link" onClick={()=>pop('edit')}>Изменить профиль</button></div>
 <label>Назначенный урок<select disabled={busy} value={focus.assigned} onChange={e=>update('assign',{pupil:focus.id,lesson:e.target.value})}><option value="">Не назначен</option>{lessons.map(l=><option key={l.id} value={l.id}>{sections[part(l.u)]} · {l.code} · {l.title}</option>)}</select></label><small>Урок появится на главной странице ученика. Когда ученик его закончит, назначение снимется.</small></div>{report(focus)}</>}</>}
 {page===5&&active&&p&&<section className="lesson panel"><div className="row"><button className="link" onClick={()=>{go(0);setTab(part(u));showUnit(u)}}><Layers size={19}/>{units[u][0]}</button><button className="close" aria-label="Выйти из урока" onClick={()=>go(0)}><X/></button></div>
 {win>=0?<div className="center"><Art i={14}/><h2>Урок пройден!</h2><p>Твой результат — {win} из {tasks(active).length} баллов. Прогресс сохранён.</p><div className="actions"><button className="soft" onClick={()=>start(active)}>Ещё раз</button>{lessons.indexOf(active)<lessons.length-1?<button className="btn" onClick={()=>start(lessons[lessons.indexOf(active)+1])}>Следующий урок</button>:<button className="btn" onClick={()=>go(4)}>Мои результаты</button>}</div></div>:intro?<><h2>{active.title}</h2>{active.id==='0-0'&&<Alphabet/>}<p>Нажми на слово и повтори за Фокси. Кнопка с черепашкой включает медленную озвучку.</p>
 <div className="learn">{active.words.map(([en,ru])=><Word key={en} en={en} ru={ru}/>)}</div>
 <div className="tip"><b><Lightbulb/>Подсказка Фокси</b><p>{active.rule}</p><div className="voice-example"><button className="link" onClick={e=>speak(active.en,false,e.currentTarget)}><Volume2 size={20}/>{active.en}{/^(May|Did|Are|Were|How)/.test(active.en)?'?':''}</button><Slow v={active.en} compact/></div><span>{active.ru}</span></div>
 <button className="btn wide" onClick={()=>{stopVoice();setIntro(false);window.scrollTo(0,0)}}>{stat(active)?.step?'Продолжить задания':'К заданиям'}</button></>:
 <Quiz key={lid} l={active} s={stat(active)} busy={busy} back={()=>setIntro(true)} send={(answer,cb)=>action(async()=>{
 const r=await api('answer',{pupil:id,lesson:lid,version:stat(active)?.version||0,answer})
 setData(d=>({...d,stats:[r.stat,...d.stats.filter(x=>x.pupil!==id||x.lesson!==lid)],pupils:d.pupils.map(x=>x.id===id&&x.assigned===lid&&r.done?{...x,assigned:''}:x)}))
 cb(r.ok);if(r.done){setWin(r.score);window.scrollTo(0,0)}
 })}/>}</section>}
 </main>
 <footer className="wrap"><span>FoxSteps · Английский для 4 класса</span>{data.admin&&<button className="link" onClick={()=>{setSelected(id);go(6)}}><Settings2 size={17}/>Управление</button>}</footer>
 {popup&&<div className="veil" onMouseDown={e=>{if(e.target===e.currentTarget)pop('')}} onKeyDown={e=>{if(e.key==='Escape')pop('')}}><section className="modal panel" role="dialog" aria-modal="true" aria-label="Меню"><button className="close" aria-label="Закрыть" onClick={()=>pop('')}><X/></button>
 {popup==='unit'?<><div className="unitHead"><Art i={units[u][1]}/><div><small>{tag(u)} {labels[u-8]}</small><h3>{units[u][0]}</h3></div></div>{group(u).map(entry)}</>:popup==='profiles'?<>
 <h3>Кто занимается?</h3>{data.pupils.filter(x=>x.own!==0).map(x=><button key={x.id} className="entry" onClick={()=>{choose(x.id);go(0)}}><span>{avatars[x.avatar]} {x.name}</span>{id===x.id&&<Check/>}</button>)}
 {data.admin&&<><button className="link pad" onClick={()=>pop('new')}><Plus/>Добавить ученика</button><button className="soft wide" onClick={()=>{setSelected(id);go(6)}}>Панель управления</button></>}
 {onDevice?transfer():data.mode==='standalone'?<button className="link pad" onClick={()=>{pop('');update('logout',{})}}><LogOut/>Выйти</button>:<a className="link pad" target="_top" href="/signout-with-chatgpt?return_to=%2F">Выйти из аккаунта</a>}</>:data.signin&&data.mode==='family'?<><h3>Вход для взрослых</h3><p>Войди через ChatGPT, чтобы добавить профиль ученика и сохранять результаты.</p><a className="btn" target="_top" href="/signin-with-chatgpt?return_to=%2F">Войти через ChatGPT</a></>:
 <form onSubmit={form} key={popup}><h3>{{signup:'Регистрация',new:'Новый ученик',edit:'Изменить профиль',login:'Вход'}[popup]}</h3>
 {['signup','login'].includes(popup)&&<><label>Логин<input required name="login" autoComplete="username" title="От 3 до 24 латинских букв, цифр или знаков подчёркивания" placeholder="Например, fox27" minLength={3} maxLength={24} pattern="[a-zA-Z0-9_]{3,24}"/></label><label>Пароль<input required name="password" type="password" autoComplete={popup==='login'?'current-password':'new-password'} placeholder="От 10 символов" minLength={10} maxLength={128}/></label></>}
 {popup!=='login'&&<><label>Как тебя называть?<input autoFocus={popup==='new'} name="name" required minLength={2} maxLength={22} placeholder="Придумай ник" defaultValue={popup==='edit'?focus.name:''}/></label><small>Не указывай фамилию, адрес или телефон.</small><div className="avatars">{avatars.map((v,i)=><button key={v} type="button" className={i===av?'picked':''} onClick={()=>setAv(i)}>{v}</button>)}</div></>}
 <p>{onDevice?'Профили видны всем, кто пользуется этим браузером.':data.mode==='family'?'Профили этой семьи и их результаты видны в одном аккаунте взрослого.':popup==='signup'?'Администратор сайта видит твой профиль и результаты уроков. Если тебе нет 18 лет, зарегистрируйся вместе со взрослым.':''}</p>
 <button className="btn wide" disabled={busy}>{popup==='login'?'Войти':popup==='edit'?'Сохранить':lid?'Начать учиться':'Создать профиль'}</button>
 {onDevice&&popup==='new'&&!p&&transfer()}{popup==='login'&&(data.registration?<button type="button" className="link pad" onClick={()=>pop('signup')}>Зарегистрироваться</button>:<p>Регистрация временно закрыта.</p>)}{popup==='signup'&&<button type="button" className="link pad" onClick={()=>pop('login')}>Уже есть аккаунт</button>}</form>}
 {errBox}</section></div>}
 </>
}
function Quiz({l,s,busy,back,send}:{l:Lesson,s?:S,busy:boolean,back:()=>void,send:(a:string,cb:(ok:boolean)=>void)=>void}){
 const qs=tasks(l),i=s?.step||0,q=qs[i], [hint,H]=useState(false),[answer,A]=useState<number[]>([]),[feedback,F]=useState(''),[visible,V]=useState(false)
 const options=shuffle(q.build?q.choices[0].split(' '):q.choices,1283+i*382+l.u*4321+l.id.charCodeAt(2)*97);if(q.build&&options.join(' ')===q.choices[0])options.reverse()
 function submit(v:string){stopVoice();send(v,ok=>{F(ok?'Верно!':'Почти! Попробуй ещё раз.');H(!ok);A([]);V(false)})}
 return <div className="quiz"><p>Задание {i+1} из {qs.length}</p><Track value={i/qs.length}/><h3>{q.title}</h3>
 {q.sound?<><Listen v={q.audio} quiz/><button className="link pad" onClick={()=>V(true)}>{visible?q.prompt:'Показать слово'}</button></>:<div className="question">{q.prompt}{q.audio&&<Listen v={q.audio}/>}</div>}
 {q.build?<><div className="build">{answer.length?answer.map(n=><button key={n} className="soft" onClick={()=>A(answer.filter(x=>x!==n))}>{options[n]}</button>):'Нажимай на слова в нужном порядке'}</div>
 <div className="actions">{options.map((v,n)=><button className="choice" key={n} disabled={answer.includes(n)} onClick={()=>A([...answer,n])}>{v}</button>)}</div>
 <button className="btn wide" disabled={busy||answer.length<options.length} onClick={()=>submit(answer.map(n=>options[n]).join(' '))}>Проверить</button></>:<div className="answers">{options.map(v=><button key={v} disabled={busy} className="choice" onClick={()=>submit(v)}>{v}</button>)}</div>}
 <p aria-live="polite" className={feedback==='Верно!'?'green':'amber'}>{feedback}</p>
 <div className="row"><button className="link" onClick={()=>{stopVoice();back()}}><BookOpen size={19}/>К объяснению</button><button className="link" onClick={()=>H(!hint)}><Lightbulb size={19}/>Подсказка</button></div>{hint&&<div className="tip">{q.hint}</div>}</div>
}
function Games({kind,quit}:{kind:number,quit:()=>void}){
 const [unit,U]=useState(0),[seed,R]=useState(42),[pick,P]=useState(''),[got,G]=useState<string[]>([]),[warn,W]=useState('')
 const set=shuffle([...new Map(group(unit).flatMap(l=>l.words).map(w=>[w[0],w])).values()],seed).slice(0,5)
 const done=got.length===set.length,word=set[got.length]
 function reset(){stopVoice();R(Math.floor(Math.random()*50000));P('');G([]);W('')}
 function match(en:string){stopVoice();const required=kind===1?pick:word[0];if(!required)return W('Сначала выбери слово слева.');if(en===required){G([...got,en]);P('');W('')}else W('Попробуй ещё раз!')}
 return <div className="panel lesson"><div className="row"><h3>{kind===1?'Найди пару':'Угадай на слух'}</h3><button className="close" aria-label="Закрыть игру" onClick={()=>{stopVoice();quit()}}><X/></button></div><label>Тема<select value={unit} onChange={e=>{U(+e.target.value);reset()}}>{units.map(([name],i)=><option value={i} key={i}>{name}</option>)}</select></label>
 <p>Найдено {got.length} из {set.length}</p><Track value={got.length/set.length}/>{done?<div className="center"><Art i={14}/><h3>Все слова найдены!</h3><button className="btn" onClick={reset}>Сыграть ещё</button></div>:<>
 {kind===2?<Listen v={word[0]} quiz/>:<><p>Выбери английское слово слева и найди его перевод справа.</p><div className="pair-slow">{pick?<Slow v={pick}/>:<span><Turtle size={18}/> Выбери слово, чтобы послушать медленно</span>}</div></>}
 <div className="actions pairs">{kind===1&&<div>{set.map(([en])=><button key={en} className={'choice '+(pick===en?'picked':'')} disabled={got.includes(en)} onClick={e=>{P(en);W('');speak(en,false,e.currentTarget)}}>{en}</button>)}</div>}
 <div>{shuffle(set,seed+21).map(([en,ru])=><button key={en} className="choice" disabled={got.includes(en)} onClick={()=>match(en)}>{ru}</button>)}</div></div><p className="amber">{warn}</p></>}</div>
}
function Alphabet(){
 const list='apple ball cat dog egg fish green hat ice jump kite lion milk nose orange pen queen red sun ten umbrella vet water box yellow zoo'.split(' ')
 const ru='яблоко мяч кот собака яйцо рыба зелёный шляпа лёд прыгать змей лев молоко нос апельсин ручка королева красный солнце десять зонт ветеринар вода коробка жёлтый зоопарк'.split(' ')
 const [n,set]=useState(0)
 return <details><summary>Начать с алфавита · 26 букв</summary><p>Нажми на букву, чтобы услышать её название. Рядом с примером нажми на динамик и послушай, как буква звучит в слове.</p><div className="letters">{list.map((w,i)=>{const a=String.fromCharCode(i+65);return <button key={i} className={n===i?'picked':''} onClick={e=>{set(i);speak(a,false,e.currentTarget)}}>{a}{a.toLowerCase()}</button>})}</div><div className="alpha-audio"><Word en={String.fromCharCode(n+65)} ru="Название буквы"/><Word en={list[n]} ru={n===10?'воздушный змей':ru[n]}/></div></details>
}
