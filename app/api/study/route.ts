import {env} from 'cloudflare:workers'
import {getChatGPTUser} from '../../chatgpt-auth'
import {service,type Store} from '../../service'
export const dynamic='force-dynamic'
export async function POST(request:Request){
 if(request.headers.get('x-fox')!=='1'||request.headers.get('sec-fetch-site')==='cross-site')return new Response(null,{status:403})
 const user=await getChatGPTUser()
 const owner=user?.userId || (import.meta.env.DEV?'preview-family':'')
 if(!owner)return Response.json({mode:'family',signin:true})
 const db=env.DB!
 const store:Store={all:async(s,...a)=>(await db.prepare(s).bind(...a).all()).results,run:async(s,...a)=>(await db.prepare(s).bind(...a).run()).meta.changes}
 const input=await request.json()
 return Response.json(await service(store,{owner,admin:true,global:false,mode:'family'},input),{headers:{'Cache-Control':'private, no-store'}})
}
