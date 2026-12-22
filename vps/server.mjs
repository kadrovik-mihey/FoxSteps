import {DatabaseSync} from 'node:sqlite'
import {createServer} from 'node:http'
import {mkdirSync,readFileSync,readdirSync} from 'node:fs'
import {randomBytes,scrypt,randomUUID,timingSafeEqual,createHash} from 'node:crypto'
import {promisify} from 'node:util'
import {fileURLToPath} from 'node:url'
import {service,validName} from './service.mjs'
const kdf=promisify(scrypt)
const hash=(pwd,salt)=>kdf(pwd,salt,64,{N:131072,r:8,p:1,maxmem:170*1024*1024})
const digest=s=>createHash('sha256').update(s).digest('hex')
const lifetime=86400*14
export function backend(file){
 const db=new DatabaseSync(file)
 db.exec('PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;')
 if(!db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='pupils'").get())db.exec(readFileSync(new URL('schema.sql',import.meta.url),'utf8'))
 db.exec(`CREATE TABLE IF NOT EXISTS accounts (id TEXT PRIMARY KEY, login TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, hash BLOB NOT NULL, admin INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS sessions (key TEXT PRIMARY KEY, owner TEXT REFERENCES accounts(id) ON DELETE CASCADE, expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS config (id INTEGER PRIMARY KEY, signup INTEGER NOT NULL);
 INSERT OR IGNORE INTO config VALUES(1,0);
 CREATE INDEX IF NOT EXISTS byowner ON pupils(owner);`)
 const all=async(q,...a)=>db.prepare(q).all(...a),run=async(q,...a)=>db.prepare(q).run(...a).changes
 const open=()=>!!db.prepare('SELECT signup FROM config WHERE id=1').get().signup
 const create=(login,salt,h,admin,name,avatar)=>{
 const id=randomUUID(),key=randomUUID()
 db.exec('BEGIN IMMEDIATE')
 try{
 db.prepare('INSERT INTO accounts VALUES(?,?,?,?,?)').run(id,login,salt,h,+admin)
 db.prepare('INSERT INTO pupils(id,owner,name,avatar,created) VALUES(?,?,?,?,?)').run(key,id,name,avatar,Date.now())
 db.exec('COMMIT')
 return {id,key}
 }catch(e){db.exec('ROLLBACK');throw e}
 }
 async function init(){
 if(db.prepare('SELECT id FROM accounts WHERE admin=1').get())throw Error('Администратор уже создан.')
 const password=randomBytes(18).toString('base64url'),salt=randomBytes(16).toString('hex')
 create('admin',salt,await hash(password,salt),true,'Фокси',0)
 return password
 }
 const rates=new Map()
 function limit(key,max){
 const now=Date.now()
 if(rates.size>5000){for(const [k,v] of rates)if(v.until<=now)rates.delete(k);if(rates.size>5000)return true}
 let r=rates.get(key);if(!r||r.until<=now){r={count:0,until:now+600000};rates.set(key,r)}
 return ++r.count>max
 }
 let active=0
 async function request(body,token,ip){
 const {act}=body
 const expired=Date.now()
 const user=db.prepare('SELECT accounts.id,admin FROM accounts JOIN sessions ON owner=accounts.id WHERE key=? AND expires>?').get(digest(token),expired)
 if(act==='logout'){await run('DELETE FROM sessions WHERE key=?',digest(token));return {clear:true}}
 if(act==='signup'||act==='login'){
 const again={error:'Много попыток. Попробуй чуть позже.'}
 if(limit('ip:'+ip,35)||active>=2)return again
 if(!db.prepare('SELECT 1 FROM accounts WHERE admin=1').get())return {error:'Сначала создай администратора на сервере.'}
 const login=typeof body.login==='string'?body.login.toLowerCase():'',pwd=body.password
 if(!/^[a-z0-9_]{3,24}$/.test(login)||typeof pwd!=='string'||pwd.length<10||pwd.length>128)return {error:'Логин — 3–24 латинских буквы, цифры или _. Пароль — 10–128 символов.'}
 if(limit('login:'+login,12))return again
 const signup=act==='signup'
 if(signup&&(!open()||!validName(body.name)||!Number.isInteger(body.avatar)||body.avatar<0||body.avatar>5))return {error:'Проверь ник и доступность регистрации.'}
 const row=db.prepare('SELECT * FROM accounts WHERE login=?').get(login)
 const salt=row?.salt||randomBytes(16).toString('hex')
 active++;let h
 try{h=await hash(pwd,salt)}finally{active--}
 let account
 if(signup){
 if(!open()||db.prepare('SELECT 1 FROM accounts WHERE login=?').get(login))return {error:'Регистрация недоступна или логин уже занят.'}
 account=create(login,salt,h,false,body.name.trim(),body.avatar)
 }else{
 if(!row||!timingSafeEqual(h,row.hash))return {error:'Неверный логин или пароль.'}
 account=row
 }
 const raw=randomBytes(32).toString('hex')
 await run('DELETE FROM sessions WHERE key=? OR expires<=?',digest(token),expired)
 await run('INSERT INTO sessions VALUES(?,?,?)',digest(raw),account.id,expired+lifetime*1000)
 return {key:account.key,session:raw}
 }
 if(!user)return {signin:true,mode:'standalone',registration:open()}
 if(act==='toggle'&&user.admin&&typeof body.open==='boolean'){await run('UPDATE config SET signup=? WHERE id=1',+body.open);return {ok:true}}
 const res=await service({all,run},{owner:user.id,mode:'standalone',admin:!!user.admin,global:!!user.admin},body)
 return act==='load'?{...res,registration:open()}:res
 }
 async function reset(login){
 const row=db.prepare('SELECT id FROM accounts WHERE login=?').get(login.toLowerCase())
 if(!row)throw Error('Логин не найден')
 const pwd=randomBytes(18).toString('base64url'),salt=randomBytes(16).toString('hex')
 const h=await hash(pwd,salt)
 db.exec('BEGIN IMMEDIATE')
 try{
 db.prepare('UPDATE accounts SET salt=?,hash=? WHERE id=?').run(salt,h,row.id)
 db.prepare('DELETE FROM sessions WHERE owner=?').run(row.id)
 db.exec('COMMIT')
 }catch(e){db.exec('ROLLBACK');throw e}
 return pwd
 }
 return {request,init,reset,close:()=>db.close()}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 process.umask(0o077)
 const dir=process.env.FOX_DATA||'./data'
 mkdirSync(dir,{recursive:true})
 const app=backend(dir+'/fox.sqlite')
 if(process.argv[2]==='init'){const password=await app.init();console.log('Логин: admin\nОдноразовый вывод пароля администратора: '+password);app.close()}
 else if(process.argv[2]==='reset'&&process.argv[3]){console.log('Новый пароль: '+await app.reset(process.argv[3]));app.close()}
 else{
 const origin=new URL(process.env.ORIGIN||'http://127.0.0.1:3000')
 const secure=origin.protocol==='https:'
 if(!secure&&!['localhost','127.0.0.1'].includes(origin.hostname))throw Error('Для внешнего адреса укажи HTTPS.')
 const mime={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css',woff2:'font/woff2',svg:'image/svg+xml',webp:'image/webp',txt:'text/plain; charset=utf-8'}
 const files=new Map(readdirSync(new URL('public/',import.meta.url)).map(n=>['/'+n,readFileSync(new URL('public/'+n,import.meta.url))]))
 const server=createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'; object-src 'none'")
 const fail=status=>{res.writeHead(status);res.end()}
 try{
 const path=req.url.split('?')[0]==='/'?'/index.html':req.url.split('?')[0]
 if(req.method==='GET'&&files.has(path)){res.setHeader('Content-Type',mime[path.split('.').pop()]);return res.end(files.get(path))}
 if(req.method!=='POST'||path!=='/api/study')return fail(404)
 if(req.headers.origin!==origin.origin||req.headers['x-fox']!=='1'||!req.headers['content-type']?.startsWith('application/json'))return fail(403)
 let size=0;const chunks=[];for await(const c of req){size+=c.length;if(size>4096)return fail(413);chunks.push(c)}
 let body;try{body=JSON.parse(Buffer.concat(chunks).toString())}catch{return fail(400)}
 if(!body||typeof body.act!=='string')return fail(400)
 const token=(req.headers.cookie||'').match(/(?:^|; *)foxsid=([a-f0-9]{64})/)?.[1]||''
 const ip=process.env.FOX_PROXY==='1'?String(req.headers['x-forwarded-for']||'').split(',').pop().trim():req.socket.remoteAddress
 const {session,clear,...result}=await app.request(body,token,ip)
 if(session||clear)res.setHeader('Set-Cookie','foxsid='+(session||'')+'; HttpOnly; SameSite=Lax; Path=/; Max-Age='+(clear?0:lifetime)+(secure?'; Secure':''))
 res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(result))
 }catch{fail(500)}
 })
 server.listen(3000,process.env.FOX_HOST||'127.0.0.1',()=>console.log('FoxSteps работает · '+origin.origin))
 }
}
