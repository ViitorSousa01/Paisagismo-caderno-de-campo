import type { SupabaseClient } from '@supabase/supabase-js'

export type LocalArea = { id:string; name:string; kind:string; size:number; light:string; irrigation:string; notes:string; latitude?:number; longitude?:number; gpsAccuracy?:number }
export type LocalJob = { id:string; title:string; areaId:string; due:string; priority:string; status:'Planejada'|'Em andamento'|'Concluída'; hours:number; notes:string; created:string }
export type LocalVisit = { id:string; date:string; areaId:string; type:string; finding:string; action:string; next:string; latitude?:number; longitude?:number; gpsAccuracy?:number }
export type LocalRoutine = { id:string; title:string; areaId:string; interval:number; next:string; active:boolean }
export type LocalStock = { id:string; name:string; unit:string; qty:number; minimum:number }
export type LocalQuote = { id:string; name:string; created:string; area:number; volume:number; total:number; hours:number; labor:number; markup:number }
export type LocalData = { areas:LocalArea[]; jobs:LocalJob[]; visits:LocalVisit[]; routines:LocalRoutine[]; stock:LocalStock[] }
type Kind = 'areas'|'jobs'|'visits'|'routines'|'stock'|'quotes'
type DirtyItem = { kind:Kind; id:string; baseVersion:string|null; changedAt:number }
type SyncResult = { data:LocalData; quotes:LocalQuote[]; workspaceId:string; pushed:number; pulled:number; conflicts:string[] }

const DIRTY_KEY='verdeos-sync-dirty-v1'
const VERSION_KEY='verdeos-sync-versions-v1'
const ID_MAP_KEY='verdeos-sync-id-map-v1'
const WORKSPACE_KEY='verdeos-sync-workspace-v1'
const USER_KEY='verdeos-sync-user-v1'
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function scopedKey(key:string,userId?:string){return userId?key+':user:'+userId:key}
function readObject<T>(key:string,fallback:T,userId?:string):T{try{return JSON.parse(localStorage.getItem(scopedKey(key,userId))||'null')??fallback}catch{return fallback}}
function writeObject(key:string,value:unknown,userId?:string){localStorage.setItem(scopedKey(key,userId),JSON.stringify(value))}
function idMap(userId?:string){return readObject<Record<string,string>>(ID_MAP_KEY,{},userId)}
function remoteId(kind:Kind,id:string,userId?:string){if(UUID.test(id))return id;const map=idMap(userId),key=kind+':'+id;if(!map[key]){map[key]=crypto.randomUUID();writeObject(ID_MAP_KEY,map,userId)}return map[key]}
function localId(kind:Kind,id:string,userId?:string){const map=idMap(userId);return Object.entries(map).find(([key,value])=>key.startsWith(kind+':')&&value===id)?.[0].slice(kind.length+1)??id}
function dirtyItems(userId?:string):Record<string,DirtyItem>{return readObject(DIRTY_KEY,{},userId)}
function versions(userId?:string):Record<string,string>{return readObject(VERSION_KEY,{},userId)}
export function markCloudDirty(kind:Kind,id:string,userId?:string){const key=kind+':'+id,dirty=dirtyItems(userId),previous=dirty[key];dirty[key]={kind,id,baseVersion:previous?.baseVersion??versions(userId)[key]??null,changedAt:Date.now()};writeObject(DIRTY_KEY,dirty,userId)}
export function localWorkspaceHasData(data:LocalData,quotes:LocalQuote[]){return Object.values(data).some(value=>value.length>0)||quotes.length>0}
export function clearLocalSyncWorkspace(userId?:string){localStorage.removeItem(scopedKey(WORKSPACE_KEY,userId))}
export function currentSyncWorkspace(userId?:string){return localStorage.getItem(scopedKey(WORKSPACE_KEY,userId))}
export function currentSyncUser(){return localStorage.getItem(USER_KEY)}
export function hasPendingCloudChanges(userId?:string){return Object.keys(dirtyItems(userId)).length>0}

function statusToRemote(status:LocalJob['status']){return status==='Concluída'?'completed':status==='Em andamento'?'in_progress':'planned'}
function statusToLocal(status:string):LocalJob['status']{return status==='completed'?'Concluída':status==='in_progress'?'Em andamento':'Planejada'}
function priorityToRemote(priority:string){const p=priority.toLowerCase();return p.includes('urg')?'urgent':p.includes('alta')||p==='high'?'high':p.includes('baixa')||p==='low'?'low':'normal'}
function priorityToLocal(priority:string){return priority==='urgent'?'Urgente':priority==='high'?'Alta':priority==='low'?'Baixa':'Normal'}
function isoDate(date:string){return date?new Date(date+'T12:00:00').toISOString():null}
function dateOnly(value:string|null){return value?value.slice(0,10):''}
function encodeVisit(v:LocalVisit){return JSON.stringify({finding:v.finding,action:v.action,next:v.next})}
function decodeVisit(notes:string){try{return JSON.parse(notes) as {finding?:string;action?:string;next?:string}}catch{return {finding:notes}}}

async function workspaceContext(client:SupabaseClient,userId:string){
 const {data:member,error}=await client.from('workspace_members').select('workspace_id,role').eq('user_id',userId).limit(1).maybeSingle()
 if(error)throw error
 if(!member?.workspace_id)throw new Error('Sua conta ainda não possui um espaço de trabalho. Aguarde a confirmação do cadastro e entre novamente.')
 const workspaceId=member.workspace_id as string
 const {data:sites,error:siteError}=await client.from('sites').select('id').eq('workspace_id',workspaceId).limit(1)
 if(siteError)throw siteError
 let siteId=sites?.[0]?.id as string|undefined
 if(!siteId){const {data:site,error:createError}=await client.from('sites').insert({workspace_id:workspaceId,name:'Meu espaço de trabalho',notes:'Local padrão criado pelo VerdeOS'}).select('id').single();if(createError)throw createError;siteId=site.id}
 localStorage.setItem(scopedKey(WORKSPACE_KEY,userId),workspaceId)
 localStorage.setItem(USER_KEY,userId)
 return {workspaceId,siteId}
}

async function remoteHasRecords(client:SupabaseClient,workspaceId:string){
 const tables=['clients','green_areas','work_orders','field_entries','materials','maintenance_routines','quotes']
 for(const table of tables){const {data,error}=await client.from(table).select('id').eq('workspace_id',workspaceId).limit(1);if(error)throw error;if(data?.length)return true}
 return false
}

export async function syncLocalData(
 client:SupabaseClient,userId:string,data:LocalData,quotes:LocalQuote[],
 options:{initialImport?:boolean;replaceLocal?:boolean}={}
):Promise<SyncResult>{
 const {workspaceId,siteId}=await workspaceContext(client,userId)
 const initialImport=Boolean(options.initialImport)
 const localData=options.replaceLocal?{areas:[],jobs:[],visits:[],routines:[],stock:[]}:data
 const localQuotes=options.replaceLocal?[]:quotes
 if(initialImport&&await remoteHasRecords(client,workspaceId))throw new Error('Este espaço já possui dados na nuvem. Para evitar sobrescrever informações de outro aparelho, escolha baixar os dados da nuvem em vez de importar este backup.')
 const dirty=options.replaceLocal?{}:dirtyItems(userId)
 if(options.replaceLocal)writeObject(DIRTY_KEY,{},userId)
 const pending=initialImport
  ? (['areas','jobs','visits','routines','stock','quotes'] as Kind[]).flatMap(kind=>{
      const list=(kind==='areas'?localData.areas:kind==='jobs'?localData.jobs:kind==='visits'?localData.visits:kind==='routines'?localData.routines:kind==='stock'?localData.stock:localQuotes) as Array<{id:string}>
      return list.map(item=>({kind,id:item.id,baseVersion:null,changedAt:0}))
    })
  : Object.values(dirty)
 const grouped:Record<Kind,DirtyItem[]>={areas:[],jobs:[],visits:[],routines:[],stock:[],quotes:[]}
 pending.forEach(item=>grouped[item.kind].push(item))
 const versionMap=versions(userId)
 let pushed=0
 const conflicts:string[]=[]
 const upload=async(kind:Kind,table:string,rows:Array<Record<string,unknown>>)=>{
  if(!rows.length)return
  const ids=rows.map(row=>String(row.id))
  const {data:remote,error:readError}=await client.from(table).select('id,updated_at').eq('workspace_id',workspaceId).in('id',ids)
  if(readError)throw readError
  const remoteVersions=new Map((remote??[]).map((row:any)=>[row.id,row.updated_at as string]))
  const allowed=rows.filter(row=>{
    const item=grouped[kind].find(x=>x.id===String(row.local_id))
    if(!item)return false
    const current=remoteVersions.get(row.id as string)
    if(current&&item.baseVersion&&new Date(current)>new Date(item.baseVersion)){conflicts.push(kind+':'+item.id);return false}
    if(current&&!item.baseVersion&&!initialImport){conflicts.push(kind+':'+item.id);return false}
    return true
  }).map(({local_id:_,...row})=>row)
  if(!allowed.length)return
  const {data:saved,error}=await client.from(table).upsert(allowed,{onConflict:'id'}).select('id,updated_at')
  if(error)throw error
  for(const row of saved??[]){const item=grouped[kind].find(x=>remoteId(kind,x.id,userId)===row.id);if(item){const key=kind+':'+item.id;versionMap[key]=row.updated_at;const latest=dirtyItems(userId)[key];if(latest&&latest.changedAt!==item.changedAt){latest.baseVersion=row.updated_at;const current=dirtyItems(userId);current[key]=latest;writeObject(DIRTY_KEY,current,userId)}else{const current=dirtyItems(userId);delete current[key];writeObject(DIRTY_KEY,current,userId)}pushed++}}
 }
 const areaRows=localData.areas.filter(x=>grouped.areas.some(d=>d.id===x.id)).map(a=>({local_id:a.id,id:remoteId('areas',a.id,userId),workspace_id:workspaceId,site_id:siteId,name:a.name,area_type:a.kind||'garden',area_m2:a.size||0,sunlight:a.light||null,irrigation:a.irrigation||null,latitude:a.latitude??null,longitude:a.longitude??null,notes:a.notes||null}))
 const jobRows=localData.jobs.filter(x=>grouped.jobs.some(d=>d.id===x.id)).map(j=>({local_id:j.id,id:remoteId('jobs',j.id,userId),workspace_id:workspaceId,site_id:siteId,green_area_id:j.areaId?remoteId('areas',j.areaId,userId):null,title:j.title,description:j.notes||null,status:statusToRemote(j.status),priority:priorityToRemote(j.priority),scheduled_for:isoDate(j.due),estimated_minutes:Math.round((j.hours||0)*60),created_by:userId}))
 const visitRows=localData.visits.filter(x=>grouped.visits.some(d=>d.id===x.id)).map(v=>({local_id:v.id,id:remoteId('visits',v.id,userId),workspace_id:workspaceId,green_area_id:v.areaId?remoteId('areas',v.areaId,userId):null,author_id:userId,entry_type:v.type||'observation',notes:encodeVisit(v),latitude:v.latitude??null,longitude:v.longitude??null,observed_at:isoDate(v.date)||new Date().toISOString()}))
 const routineRows=localData.routines.filter(x=>grouped.routines.some(d=>d.id===x.id)).map(r=>({local_id:r.id,id:remoteId('routines',r.id,userId),workspace_id:workspaceId,green_area_id:r.areaId?remoteId('areas',r.areaId,userId):null,title:r.title,interval_days:r.interval,next_due:r.next,is_active:r.active,created_by:userId}))
 const stockRows=localData.stock.filter(x=>grouped.stock.some(d=>d.id===x.id)).map(s=>({local_id:s.id,id:remoteId('stock',s.id,userId),workspace_id:workspaceId,name:s.name,unit:s.unit,quantity:s.qty,minimum_quantity:s.minimum}))
 const quoteRows=localQuotes.filter(x=>grouped.quotes.some(d=>d.id===x.id)).map(q=>({local_id:q.id,id:remoteId('quotes',q.id,userId),workspace_id:workspaceId,title:q.name,created_on:q.created,area_m2:q.area,material_volume_m3:q.volume,total_amount:q.total,labor_hours:q.hours,hourly_cost:q.labor,markup_percent:q.markup,created_by:userId}))
 await upload('areas','green_areas',areaRows)
 await upload('jobs','work_orders',jobRows)
 await upload('visits','field_entries',visitRows)
 await upload('routines','maintenance_routines',routineRows)
 await upload('stock','materials',stockRows)
 await upload('quotes','quotes',quoteRows)
 writeObject(VERSION_KEY,versionMap,userId)

 const [areas,jobs,visits,routines,stock,cloudQuotes]=await Promise.all([
  client.from('green_areas').select('*').eq('workspace_id',workspaceId),
  client.from('work_orders').select('*').eq('workspace_id',workspaceId),
  client.from('field_entries').select('*').eq('workspace_id',workspaceId),
  client.from('maintenance_routines').select('*').eq('workspace_id',workspaceId),
  client.from('materials').select('*').eq('workspace_id',workspaceId),
  client.from('quotes').select('*').eq('workspace_id',workspaceId)
 ])
 for(const result of [areas,jobs,visits,routines,stock,cloudQuotes])if(result.error)throw result.error
 const merge=<T extends {id:string}>(local:T[],remote:T[],kind:Kind):T[]=>{
  const localById=new Map(local.map(x=>[x.id,x]))
  const pendingKeys=new Set(Object.values(dirtyItems(userId)).map(x=>kind+':'+x.id))
  for(const item of remote){const id=localId(kind,item.id,userId);if(!pendingKeys.has(kind+':'+id))localById.set(id,{...item,id} as T)}
  return [...localById.values()]
 }
 const nextAreas=(areas.data??[]).map((a:any)=>({id:localId('areas',a.id,userId),name:a.name,kind:a.area_type,size:Number(a.area_m2??0),light:a.sunlight??'',irrigation:a.irrigation??'',notes:a.notes??'',latitude:a.latitude??undefined,longitude:a.longitude??undefined}))
 const nextJobs=(jobs.data??[]).map((j:any)=>({id:localId('jobs',j.id,userId),title:j.title,areaId:j.green_area_id?localId('areas',j.green_area_id,userId):'',due:dateOnly(j.scheduled_for),priority:priorityToLocal(j.priority),status:statusToLocal(j.status),hours:Number(j.estimated_minutes??0)/60,notes:j.description??'',created:dateOnly(j.created_at)}))
 const nextVisits=(visits.data??[]).map((v:any)=>{const notes=decodeVisit(v.notes);return{id:localId('visits',v.id,userId),date:dateOnly(v.observed_at),areaId:v.green_area_id?localId('areas',v.green_area_id,userId):'',type:v.entry_type,finding:notes.finding??'',action:notes.action??'',next:notes.next??'',latitude:v.latitude??undefined,longitude:v.longitude??undefined}})
 const nextRoutines=(routines.data??[]).map((r:any)=>({id:localId('routines',r.id,userId),title:r.title,areaId:r.green_area_id?localId('areas',r.green_area_id,userId):'',interval:r.interval_days,next:r.next_due,active:r.is_active}))
 const nextStock=(stock.data??[]).map((s:any)=>({id:localId('stock',s.id,userId),name:s.name,unit:s.unit,qty:Number(s.quantity),minimum:Number(s.minimum_quantity)}))
 const nextQuotes=(cloudQuotes.data??[]).map((q:any)=>({id:localId('quotes',q.id,userId),name:q.title,created:q.created_on,area:Number(q.area_m2),volume:Number(q.material_volume_m3),total:Number(q.total_amount),hours:Number(q.labor_hours),labor:Number(q.hourly_cost),markup:Number(q.markup_percent)}))
 const nextData:LocalData={
  areas:merge(localData.areas,nextAreas,'areas'),
  jobs:merge(localData.jobs,nextJobs,'jobs'),
  visits:merge(localData.visits,nextVisits,'visits'),
  routines:merge(localData.routines,nextRoutines,'routines'),
  stock:merge(localData.stock,nextStock,'stock')
 }
 const mergedQuotes=merge(localQuotes,nextQuotes,'quotes')
 const allRemote=[...(areas.data??[]).map((x:any)=>['areas',x]),...(jobs.data??[]).map((x:any)=>['jobs',x]),...(visits.data??[]).map((x:any)=>['visits',x]),...(routines.data??[]).map((x:any)=>['routines',x]),...(stock.data??[]).map((x:any)=>['stock',x]),...(cloudQuotes.data??[]).map((x:any)=>['quotes',x])]
 for(const [kind,row] of allRemote as Array<[Kind,any]>){const id=localId(kind,row.id,userId);if(row.updated_at)versionMap[kind+':'+id]=row.updated_at}
 writeObject(VERSION_KEY,versionMap,userId)
 return {data:nextData,quotes:mergedQuotes,workspaceId,pushed,pulled:allRemote.length,conflicts}
}


export async function resolveCloudConflicts(
 client:SupabaseClient,
 workspaceId:string,
 conflicts:string[],
 strategy:'cloud'|'local',
 userId?:string
){
 const dirty=dirtyItems(userId)
 const tableFor:Record<Kind,string>={areas:'green_areas',jobs:'work_orders',visits:'field_entries',routines:'maintenance_routines',stock:'materials',quotes:'quotes'}
 for(const conflict of conflicts){
  const separator=conflict.indexOf(':')
  const kind=conflict.slice(0,separator) as Kind
  const id=conflict.slice(separator+1)
  const key=kind+':'+id
  if(strategy==='cloud'){delete dirty[key];continue}
  const {data,error}=await client.from(tableFor[kind]).select('updated_at').eq('workspace_id',workspaceId).eq('id',remoteId(kind,id,userId)).maybeSingle()
  if(error)throw error
  if(!data?.updated_at)throw new Error('Não foi possível verificar a versão mais recente de um registro.')
  if(dirty[key])dirty[key].baseVersion=data.updated_at
 }
 writeObject(DIRTY_KEY,dirty,userId)
}

export function isCloudDirty(kind:Kind,id:string,userId?:string){return Boolean(dirtyItems(userId)[kind+':'+id])}
