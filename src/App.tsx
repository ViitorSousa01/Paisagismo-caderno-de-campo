import { useEffect, useMemo, useRef, useState } from 'react'
import { supabase, isAuthEnabled } from './lib/supabase'
import { captureFieldLocation, captureFieldPhoto, confirmFieldAction, isNativeAndroid } from './lib/native'
import { App as NativeApp } from '@capacitor/app'
import { Camera } from '@capacitor/camera'
import { Geolocation } from '@capacitor/geolocation'
import { Browser } from '@capacitor/browser'
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'
import { currentSyncUser, hasPendingCloudChanges, isCloudDirty, localWorkspaceHasData, markCloudDirty, resolveCloudConflicts, syncLocalData } from './lib/cloudSync'
import type { FormEvent, ReactNode } from 'react'
import {
  Activity, AlertTriangle, ArrowDownToLine, ArrowRight, BarChart3, CalendarDays, Camera as CameraIcon, Database, Moon, RefreshCw, ShieldCheck, Sun,
  Check, CheckCircle2, ChevronDown, ClipboardList, Cloud, Download, Droplets,
  FileText, Flower2, Gauge, HardHat, Leaf, MapPin, Menu, Package, Plus, Ruler,
  Search, Settings, Shovel, Sprout, Trash2, TreePine, Upload, Wallet, X
} from 'lucide-react'

type Status = 'Planejada' | 'Em andamento' | 'Concluída'
type Area = { id:string; name:string; kind:string; size:number; light:string; irrigation:string; notes:string; latitude?:number; longitude?:number; gpsAccuracy?:number }
type Job = { id:string; title:string; areaId:string; due:string; priority:string; status:Status; hours:number; notes:string; created:string }
type Visit = { id:string; date:string; areaId:string; type:string; finding:string; action:string; next:string; latitude?:number; longitude?:number; gpsAccuracy?:number; photoDataUrl?:string }
type Routine = { id:string; title:string; areaId:string; interval:number; next:string; active:boolean }
type Stock = { id:string; name:string; unit:string; qty:number; minimum:number }
type Quote = { id:string; name:string; created:string; area:number; volume:number; total:number; hours:number; labor:number; markup:number }
type AppData = { areas:Area[]; jobs:Job[]; visits:Visit[]; routines:Routine[]; stock:Stock[] }
type Tab = 'inicio'|'servicos'|'areas'|'campo'|'calculadoras'|'rotinas'|'estoque'|'documentos'|'configuracoes'

const KEY='verdeos-data-v2'
const today=()=>new Date().toLocaleDateString('en-CA')
const uid=()=>crypto.randomUUID?.() ?? String(Date.now()+Math.random())
const blank:AppData={areas:[],jobs:[],visits:[],routines:[],stock:[]}
function load():AppData{try{const raw=localStorage.getItem(KEY);if(!raw)return blank;const parsed=JSON.parse(raw);return {...blank,...parsed}}catch{return blank}}
const money=(v:number)=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
const num=(v:number)=>v.toLocaleString('pt-BR',{maximumFractionDigits:2})
const dateLabel=(s:string)=>s?new Date(s+'T12:00:00').toLocaleDateString('pt-BR'):'Sem data'
const addDays=(date:string,days:number)=>{const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+days);return d.toLocaleDateString('en-CA')}
const docs=[
 {title:'Diagnóstico e preparo do solo',desc:'Inspeção, limpeza, compactação e acabamento.',path:'docs/preparo-do-solo.md',icon:Shovel},
 {title:'Plantio e espaçamento',desc:'Planejamento, marcação, covas e pós-plantio.',path:'docs/plantio-e-espacamento.md',icon:Sprout},
 {title:'Irrigação e adubação',desc:'Manejo orientado pela observação e segurança.',path:'docs/irrigacao-e-adubacao.md',icon:Droplets},
 {title:'Manejo de gramados',desc:'Inspeção, corte, falhas e acompanhamento.',path:'docs/gramados.md',icon:TreePine},
 {title:'Exercício: diagnóstico de canteiro',desc:'Treine separar observação, hipótese e decisão.',path:'exercicios/01-diagnostico-de-canteiro.md',icon:ClipboardList},
 {title:'Checklist de implantação',desc:'Etapas para implantação de canteiros.',path:'checklists/implantacao-de-canteiro.md',icon:CheckCircle2},
 {title:'Checklist de manutenção',desc:'Rotina de inspeção e manutenção.',path:'checklists/manutencao-semanal.md',icon:CalendarDays}
]
const repoUrl='https://github.com/ViitorSousa01/Paisagismo-caderno-de-campo'
const nav:{id:Tab;label:string;icon:any;group:string}[]=[
 {id:'inicio',label:'Painel',icon:BarChart3,group:'GESTÃO'},
 {id:'servicos',label:'Ordens de serviço',icon:ClipboardList,group:'GESTÃO'},
 {id:'areas',label:'Áreas verdes',icon:MapPin,group:'GESTÃO'},
 {id:'campo',label:'Diário de campo',icon:FileText,group:'CAMPO'},
 {id:'calculadoras',label:'Calculadoras',icon:Gauge,group:'CAMPO'},
 {id:'rotinas',label:'Plano de manutenção',icon:CalendarDays,group:'CAMPO'},
 {id:'estoque',label:'Materiais',icon:Package,group:'OPERAÇÃO'},
 {id:'documentos',label:'Base técnica',icon:Leaf,group:'OPERAÇÃO'},
 {id:'configuracoes',label:'Configurações',icon:Settings,group:'SISTEMA'}
]

function App(){
 const [session,setSession]=useState<any>(null)
 const [passwordRecovery,setPasswordRecovery]=useState(false)
 const [ready,setReady]=useState(!isAuthEnabled)
 useEffect(()=>{
  if(!isAuthEnabled||!supabase){setReady(true);return}
  supabase.auth.getSession().then(({data})=>{setSession(data.session);setReady(true)})
  const {data:{subscription}}=supabase.auth.onAuthStateChange((event,next)=>{setSession(next);if(event==='PASSWORD_RECOVERY')setPasswordRecovery(true);setReady(true)})
  return ()=>subscription.unsubscribe()
 },[])
 useEffect(()=>{
  const client=supabase
  if(!client||!isNativeAndroid())return
  let listener:{remove:()=>Promise<void>}|undefined
  NativeApp.addListener('appUrlOpen',async({url})=>{
   if(!url.startsWith('br.com.verdeos.app://auth/callback'))return
   await Browser.close().catch(()=>undefined)
   const callback=new URL(url)
   const code=callback.searchParams.get('code')
   if(code){const {error}=await client.auth.exchangeCodeForSession(code);if(error)console.error('Falha no retorno do login:',error.message)}
   else{
    const params=new URLSearchParams(callback.hash.replace(/^#/,''))
    const access_token=params.get('access_token'),refresh_token=params.get('refresh_token')
    if(access_token&&refresh_token){const {error}=await client.auth.setSession({access_token,refresh_token});if(error)console.error('Falha ao restaurar sessão:',error.message)}
   }
  }).then(handle=>{listener=handle})
  return ()=>{void listener?.remove()}
 },[])
 if(!isAuthEnabled)return <WorkspaceApp/>
 if(!ready)return <div className="auth-screen"><div className="auth-card"><div className="auth-mark"><Sprout size={27}/></div><h1>VerdeOS</h1><p>Preparando seu espaço de trabalho…</p></div></div>
 if(!session)return <AuthScreen/>
 if(passwordRecovery)return <PasswordRecoveryScreen onComplete={()=>setPasswordRecovery(false)}/>
 return <WorkspaceApp userId={session.user.id} onSignOut={()=>supabase?.auth.signOut()}/>
}

function PasswordRecoveryScreen({onComplete}:{onComplete:()=>void}){
 const [password,setPassword]=useState('')
 const [confirmPassword,setConfirmPassword]=useState('')
 const [busy,setBusy]=useState(false)
 const [message,setMessage]=useState('')
 const [error,setError]=useState('')
 async function save(e:FormEvent){
  e.preventDefault();setError('');setMessage('')
  if(password.length<12){setError('Use uma senha com pelo menos 12 caracteres.');return}
  if(password!==confirmPassword){setError('As senhas não coincidem.');return}
  if(!supabase){setError('Serviço de contas não configurado.');return}
  setBusy(true)
  try{const {error}=await supabase.auth.updateUser({password});if(error)throw error;setMessage('Senha atualizada com sucesso.');window.setTimeout(onComplete,900)}
  catch(err){setError(err instanceof Error?err.message:'Não foi possível atualizar a senha.')}
  finally{setBusy(false)}
 }
 return <main className="auth-screen"><div className="auth-card"><div className="auth-brand"><div className="auth-mark"><Sprout size={27}/></div><span>VerdeOS</span></div><div className="auth-kicker">SEGURANÇA DA CONTA</div><h1>Defina uma nova senha</h1><p className="auth-description">Escolha uma senha forte com pelo menos 12 caracteres.</p><form onSubmit={save} className="auth-form"><label>Nova senha<input type="password" required minLength={12} autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)}/></label><label>Confirmar nova senha<input type="password" required minLength={12} autoComplete="new-password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)}/></label>{error&&<div className="auth-error" role="alert">{error}</div>}{message&&<div className="auth-message" role="status">{message}</div>}<button className="btn btn-primary auth-submit" disabled={busy}>{busy?'Salvando…':'Atualizar senha'}</button></form></div></main>
}

function AuthScreen(){
 const [mode,setMode]=useState<'login'|'signup'|'reset'>('login')
 const [email,setEmail]=useState('')
 const [password,setPassword]=useState('')
 const [fullName,setFullName]=useState('')
 const [workspace,setWorkspace]=useState('')
 const [workspaceType,setWorkspaceType]=useState<'individual'|'company'|'condominium'|'club'>('individual')
 const [busy,setBusy]=useState(false)
 const [message,setMessage]=useState('')
 const [error,setError]=useState('')
 const [googleBusy,setGoogleBusy]=useState(false)
 async function continueWithGoogle(){
  setGoogleBusy(true);setError('');setMessage('')
  try{
   if(!supabase)throw new Error('Serviço de contas não configurado.')
   const native=isNativeAndroid()
   const {data,error}=await supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:native?'br.com.verdeos.app://auth/callback':window.location.href,skipBrowserRedirect:native}})
   if(error)throw error
   if(native&&data.url)await Browser.open({url:data.url})
  }catch(err){setError(err instanceof Error?err.message:'Não foi possível iniciar o acesso com Google. Confira se o provedor Google está habilitado no serviço de autenticação.')}
  finally{setGoogleBusy(false)}
 }
 async function submit(e:FormEvent){
  e.preventDefault();setBusy(true);setError('');setMessage('')
  try{
   if(!supabase)throw new Error('Serviço de contas não configurado.')
   if(mode==='signup'){
    const {data,error}=await supabase.auth.signUp({email,password,options:{emailRedirectTo:isNativeAndroid()?'br.com.verdeos.app://auth/callback':window.location.href,data:{full_name:fullName,workspace_name:workspace||fullName+' — Meu espaço',workspace_type:workspaceType}}})
    if(error)throw error
    if(!data.session)setMessage('Cadastro recebido. Confira seu e-mail para confirmar a conta e depois entre no VerdeOS.')
   }else if(mode==='login'){
    const {error}=await supabase.auth.signInWithPassword({email,password})
    if(error)throw error
   }else{
    const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:isNativeAndroid()?'br.com.verdeos.app://auth/callback':window.location.href})
    if(error)throw error
    setMessage('Se o e-mail estiver cadastrado, você receberá um link para redefinir a senha.')
   }
  }catch(err){setError(err instanceof Error?err.message:'Não foi possível concluir. Tente novamente.')}
  finally{setBusy(false)}
 }
 return <main className="auth-screen">
  <div className="auth-card">
   <div className="auth-brand"><div className="auth-mark"><Sprout size={27}/></div><span>VerdeOS</span></div>
   <div className="auth-kicker">GESTÃO PROFISSIONAL DE ÁREAS VERDES</div>
   <h1>{mode==='signup'?'Crie seu espaço de trabalho':mode==='reset'?'Recuperar acesso':'Bem-vindo de volta'}</h1>
   <p className="auth-description">{mode==='signup'?'Organize clientes, jardins, equipes e serviços em um só lugar.':mode==='reset'?'Informe seu e-mail para receber as instruções de recuperação.':'Entre para acessar seus serviços, áreas e registros de campo.'}</p>
   <form onSubmit={submit} className="auth-form">
    {mode==='signup'&&<><label>Seu nome<input required value={fullName} onChange={e=>setFullName(e.target.value)} placeholder="Nome completo"/></label><label>Nome do espaço ou empresa<input value={workspace} onChange={e=>setWorkspace(e.target.value)} placeholder="Ex.: Vitor Paisagismo"/></label><label>Tipo de espaço<select value={workspaceType} onChange={e=>setWorkspaceType(e.target.value as typeof workspaceType)}><option value="individual">Profissional autônomo</option><option value="company">Empresa de paisagismo</option><option value="condominium">Condomínio</option><option value="club">Clube ou instituição</option></select></label></>}
    <label>E-mail<input type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="voce@email.com"/></label>
    {mode!=='reset'&&<label>Senha<input type="password" required minLength={12} autoComplete={mode==='signup'?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Mínimo de 12 caracteres"/></label>}
    {error&&<div className="auth-error" role="alert">{error}</div>}
    {message&&<div className="auth-message" role="status">{message}</div>}
    <button type="button" className="btn btn-google auth-submit" disabled={busy||googleBusy||mode==='reset'} onClick={continueWithGoogle}><GoogleMark/>{googleBusy?'Conectando…':'Continuar com Google'}</button>
    <div className="auth-divider"><span>ou use seu e-mail</span></div>
    <button className="btn btn-primary auth-submit" disabled={busy}>{busy?'Aguarde…':mode==='signup'?'Criar conta':mode==='reset'?'Enviar recuperação':'Entrar no VerdeOS'}</button>
   </form>
   <div className="auth-links">
    {mode==='login'&&<><button onClick={()=>{setMode('reset');setMessage('');setError('')}}>Esqueci minha senha</button><span>·</span><button onClick={()=>{setMode('signup');setMessage('');setError('')}}>Criar conta</button></>}
    {mode!=='login'&&<button onClick={()=>{setMode('login');setMessage('');setError('')}}>Voltar para entrar</button>}
   </div>
   <div className="auth-privacy">Seus dados ficam separados por espaço de trabalho. A localização só é solicitada quando você usa uma função de campo.</div>
  </div>
 </main>
}

function WorkspaceApp({onSignOut,userId}:{onSignOut?:()=>void;userId?:string}){
 const [db,setDb]=useState<AppData>(load)
 const [quotes,setQuotes]=useState<Quote[]>(()=>{try{return JSON.parse(localStorage.getItem('verdeos-quotes')||'[]')}catch{return []}})
 const [preferences,setPreferences]=useState<{theme:'light'|'dark';compact:boolean;haptics:boolean}>(()=>{try{const saved=JSON.parse(localStorage.getItem('verdeos-settings-v1')||'{}');return {theme:saved.theme==='dark'?'dark':'light',compact:Boolean(saved.compact),haptics:saved.haptics!==false}}catch{return {theme:'light',compact:false,haptics:true}}})
 const [permissions,setPermissions]=useState({camera:'Ainda não verificada',location:'Ainda não verificada'})
 const [permissionBusy,setPermissionBusy]=useState(false)
 const [visitPhoto,setVisitPhoto]=useState<string|null>(null)
 const [tab,setTab]=useState<Tab>('inicio')
 const [mobileNav,setMobileNav]=useState(false)
 const [query,setQuery]=useState('')
 const [toast,setToast]=useState('')
 const [cloudState,setCloudState]=useState('Somente neste aparelho')
 const [cloudBusy,setCloudBusy]=useState(false)
 const [cloudReady,setCloudReady]=useState(false)
 const [migrationPrompt,setMigrationPrompt]=useState(false)
 const [accountMismatch,setAccountMismatch]=useState(false)
 const [cloudConflicts,setCloudConflicts]=useState<string[]>([])
 const [workspaceId,setWorkspaceId]=useState('')
 const syncLock=useRef(false)
 const importRef=useRef<HTMLInputElement>(null)
 const [jobForm,setJobForm]=useState(false)
 const [areaForm,setAreaForm]=useState(false)
 const [visitForm,setVisitForm]=useState(false)
 const [routineForm,setRoutineForm]=useState(false)
 const [stockForm,setStockForm]=useState(false)
 const [areaGps,setAreaGps]=useState<{latitude:number;longitude:number;accuracy:number}|null>(null)
 const [visitGps,setVisitGps]=useState<{latitude:number;longitude:number;accuracy:number}|null>(null)
 const [gpsBusy,setGpsBusy]=useState(false)
 const [calc,setCalc]=useState('solo')
 const [calcArea,setCalcArea]=useState('30')
 const [calcDepth,setCalcDepth]=useState('5')
 const [calcMargin,setCalcMargin]=useState('10')
 const [calcLength,setCalcLength]=useState('10')
 const [calcWidth,setCalcWidth]=useState('5')
 const [calcSpacing,setCalcSpacing]=useState('0.5')
 const [calcRate,setCalcRate]=useState('12')
 const [calcHours,setCalcHours]=useState('8')
 const [calcLabor,setCalcLabor]=useState('35')
 const [calcOther,setCalcOther]=useState('0')
 const [calcMarkup,setCalcMarkup]=useState('20')
 const [quoteName,setQuoteName]=useState('Serviço de paisagismo')
 const [quoteSaved,setQuoteSaved]=useState(false)

 useEffect(()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch{notify('Armazenamento cheio. Exporte seus dados e libere espaço.')}},[db])
 useEffect(()=>{try{localStorage.setItem('verdeos-settings-v1',JSON.stringify(preferences))}catch{};document.documentElement.dataset.theme=preferences.theme;document.documentElement.dataset.density=preferences.compact?'compact':'comfortable'},[preferences])
 useEffect(()=>{try{localStorage.setItem('verdeos-quotes',JSON.stringify(quotes))}catch{notify('Não foi possível salvar o histórico de estimativas.')}},[quotes])
 useEffect(()=>{if(tab==='configuracoes')void refreshPermissions()},[tab])
 function notify(message:string){setToast(message);window.setTimeout(()=>setToast(''),2800);if(preferences.haptics)void confirmFieldAction()}
 async function refreshPermissions(){if(!isNativeAndroid()){setPermissions({camera:'Gerenciada pelo navegador',location:'Gerenciada pelo navegador'});return}try{const [camera,location]=await Promise.all([Camera.checkPermissions(),Geolocation.checkPermissions()]);setPermissions({camera:camera.camera,location:location.location==='granted'||location.coarseLocation==='granted'?'Concedida':location.location})}catch{setPermissions({camera:'Não foi possível consultar',location:'Não foi possível consultar'})}}
 async function requestCameraPermission(){try{setPermissionBusy(true);const result=await Camera.requestPermissions();setPermissions(old=>({...old,camera:result.camera}));notify(result.camera==='granted'?'Acesso à câmera autorizado.':'Acesso à câmera não autorizado.')}catch(err){notify(err instanceof Error?err.message:'Não foi possível solicitar acesso à câmera.')}finally{setPermissionBusy(false)}}
 async function requestLocationPermission(){try{setPermissionBusy(true);const result=await Geolocation.requestPermissions();const granted=result.location==='granted'||result.coarseLocation==='granted';setPermissions(old=>({...old,location:granted?'Concedida':result.location}));notify(granted?'Acesso à localização autorizado.':'Acesso à localização não autorizado.')}catch(err){notify(err instanceof Error?err.message:'Não foi possível solicitar acesso à localização.')}finally{setPermissionBusy(false)}}
 async function capturePhoto(){try{const photo=await captureFieldPhoto();if(!photo.dataUrl)throw new Error('A câmera não retornou uma imagem.');setVisitPhoto(photo.dataUrl);notify('Foto anexada ao registro de campo.')}catch(err){notify(err instanceof Error?err.message:'Não foi possível capturar a foto.')}}
 async function resolveSyncConflicts(strategy:'cloud'|'local'){
  if(!supabase||!workspaceId||!cloudConflicts.length)return
  try{
   await resolveCloudConflicts(supabase,workspaceId,cloudConflicts,strategy)
   setCloudConflicts([])
   notify(strategy==='cloud'?'Versões da nuvem selecionadas.':'Suas versões locais serão enviadas agora.')
   void runCloudSync()
  }catch(err){notify(err instanceof Error?err.message:'Não foi possível resolver os conflitos.')}
 }
 async function runCloudSync(initialImport=false,replaceLocal=false){
  if(!supabase||!userId||syncLock.current)return
  syncLock.current=true;setCloudBusy(true);setCloudState('Sincronizando…')
  try{
   if(initialImport)await exportData(true)
   const sourceData=replaceLocal?blank:db
   const sourceQuotes=replaceLocal?[]:quotes
   const result=await syncLocalData(supabase,userId,sourceData,sourceQuotes,{initialImport,replaceLocal})
   setDb(current=>{
    const mergeCurrent=<T extends {id:string}>(local:T[],remote:T[],kind:'areas'|'jobs'|'visits'|'routines'|'stock')=>{
     const byId=new Map(remote.map(item=>[item.id,item]))
     for(const item of local)if(isCloudDirty(kind,item.id))byId.set(item.id,item)
     return [...byId.values()]
    }
    return {areas:mergeCurrent(current.areas,result.data.areas,'areas'),jobs:mergeCurrent(current.jobs,result.data.jobs,'jobs'),visits:mergeCurrent(current.visits,result.data.visits,'visits'),routines:mergeCurrent(current.routines,result.data.routines,'routines'),stock:mergeCurrent(current.stock,result.data.stock,'stock')}
   });setQuotes(current=>{const byId=new Map(result.quotes.map(item=>[item.id,item]));for(const item of current)if(isCloudDirty('quotes',item.id))byId.set(item.id,item);return [...byId.values()]});setWorkspaceId(result.workspaceId);setCloudReady(true);setMigrationPrompt(false);setAccountMismatch(false);setCloudConflicts(result.conflicts)
   setCloudState(result.conflicts.length?result.conflicts.length+' conflito(s) para revisar':'Sincronizado')
   notify(result.conflicts.length?'Alguns registros mudaram em outro aparelho. Mantive suas alterações locais para evitar perda.':result.pushed+' envio(s) · '+result.pulled+' registro(s) na nuvem.')
  }catch(err){setCloudState('Sincronização pendente');notify(err instanceof Error?err.message:'Não foi possível sincronizar. Seus dados locais foram preservados.')}
  finally{syncLock.current=false;setCloudBusy(false)}
 }
 useEffect(()=>{
  if(!userId||!supabase)return
  const previousUser=currentSyncUser()
  if(localWorkspaceHasData(db,quotes)&&previousUser!==userId){setMigrationPrompt(true);setAccountMismatch(Boolean(previousUser&&previousUser!==userId));setCloudState('Escolha como unir os dados')}
  else{void runCloudSync(false,previousUser!==userId)}
 },[userId])
 useEffect(()=>{
  if(!userId||!cloudReady||migrationPrompt||cloudBusy||cloudConflicts.length>0||!hasPendingCloudChanges())return
  const timer=window.setTimeout(()=>{void runCloudSync()},900)
  return ()=>window.clearTimeout(timer)
 },[db,quotes,userId,cloudReady,migrationPrompt,cloudBusy])
 useEffect(()=>{
  if(!userId)return
  const onOnline=()=>{
   if(!migrationPrompt&&!cloudBusy&&cloudConflicts.length===0&&(cloudReady||!localWorkspaceHasData(db,quotes)))void runCloudSync(false,!cloudReady)
  }
  window.addEventListener('online',onOnline)
  return ()=>window.removeEventListener('online',onOnline)
 },[userId,cloudReady,migrationPrompt,cloudBusy,cloudConflicts,db,quotes])

 const areaName=(id:string)=>db.areas.find(a=>a.id===id)?.name||'Área não definida'
 const openJobs=db.jobs.filter(j=>j.status!=='Concluída')
 const dueRoutines=db.routines.filter(r=>r.active&&r.next<=today())
 const lowStock=db.stock.filter(s=>s.qty<=s.minimum)
 const completed=db.jobs.filter(j=>j.status==='Concluída').length
 const filteredJobs=useMemo(()=>db.jobs.filter(j=>(j.title+' '+areaName(j.areaId)+' '+j.status).toLowerCase().includes(query.toLowerCase())),[db.jobs,query])
 function update<K extends keyof AppData>(key:K,items:AppData[K]){
  setDb(old=>{
   const before=old[key] as Array<{id:string}>,after=items as Array<{id:string}>
   const kind=key==='areas'?'areas':key==='jobs'?'jobs':key==='visits'?'visits':key==='routines'?'routines':key==='stock'?'stock':null
   if(kind)for(const item of after){const prior=before.find(x=>x.id===item.id);if(!prior||JSON.stringify(prior)!==JSON.stringify(item))markCloudDirty(kind,item.id)}
   return {...old,[key]:items}
  })
 }
 function changeJob(id:string,patch:Partial<Job>){update('jobs',db.jobs.map(j=>j.id===id?{...j,...patch}:j))}
 async function exportData(requireConfirmation=false){
  const content=JSON.stringify({app:'VerdeOS',version:2,exportedAt:new Date().toISOString(),data:{...db,quotes}},null,2)
  const filename='verdeos-backup-'+today()+'.json'
  if(isNativeAndroid()){
   const file=await Filesystem.writeFile({path:filename,data:content,directory:Directory.Cache,encoding:Encoding.UTF8})
   await Share.share({title:'Backup VerdeOS',text:'Backup dos dados do VerdeOS',url:file.uri,dialogTitle:'Salvar backup do VerdeOS'})
  }else{
   const blob=new Blob([content],{type:'application/json'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=filename;a.click();URL.revokeObjectURL(url)
  }
  if(requireConfirmation&&!window.confirm('Você conseguiu salvar o arquivo de backup? A migração só continuará depois dessa confirmação.'))throw new Error('Migração cancelada. Seus dados locais continuam intactos.')
  notify('Backup exportado. Guarde o arquivo em local seguro.')
}
 async function importData(file?:File){if(!file)return;try{const value=JSON.parse(await file.text());const incoming=value.data??value;if(!Array.isArray(incoming.areas)||!Array.isArray(incoming.jobs))throw new Error('Arquivo inválido');if(confirm('Importar este backup e substituir os dados atuais neste aparelho?')){const {quotes:importedQuotes,...importedData}=incoming;const restored={...blank,...importedData};setDb(restored);setQuotes(Array.isArray(importedQuotes)?importedQuotes:[]);for(const kind of ['areas','jobs','visits','routines','stock'] as const)for(const item of restored[kind])markCloudDirty(kind,item.id);if(Array.isArray(importedQuotes))for(const item of importedQuotes)markCloudDirty('quotes',item.id);notify('Backup importado.')}}catch{notify('Não foi possível importar. Confira se é um backup VerdeOS.')}if(importRef.current)importRef.current.value=''}
 function clearData(){if(confirm('Apagar todos os dados locais deste aparelho? Faça um backup antes.')){setDb(blank);setQuotes([]);notify('Dados locais apagados.')}}
 async function captureGps(target:'area'|'visit'){try{setGpsBusy(true);const pos=await captureFieldLocation();const point={latitude:pos.latitude,longitude:pos.longitude,accuracy:pos.accuracy};if(target==='area')setAreaGps(point);else setVisitGps(point);notify('Localização registrada com precisão de '+Math.round(pos.accuracy)+' m.')}catch(err){notify(err instanceof Error?err.message:'Não foi possível obter a localização.')}finally{setGpsBusy(false)}}
 function submitArea(e:FormEvent<HTMLFormElement>){e.preventDefault();const f=new FormData(e.currentTarget);const a:Area={id:uid(),name:String(f.get('name')),kind:String(f.get('kind')),size:Number(f.get('size'))||0,light:String(f.get('light')),irrigation:String(f.get('irrigation')),notes:String(f.get('notes')),latitude:areaGps?.latitude,longitude:areaGps?.longitude,gpsAccuracy:areaGps?.accuracy};update('areas',[a,...db.areas]);setAreaGps(null);setAreaForm(false);notify('Área cadastrada.')}
 function submitJob(e:FormEvent<HTMLFormElement>){e.preventDefault();const f=new FormData(e.currentTarget);const j:Job={id:uid(),title:String(f.get('title')),areaId:String(f.get('areaId')),due:String(f.get('due')),priority:String(f.get('priority')),status:'Planejada',hours:Number(f.get('hours'))||0,notes:String(f.get('notes')),created:today()};update('jobs',[j,...db.jobs]);setJobForm(false);notify('Ordem de serviço criada.')}
 function submitVisit(e:FormEvent<HTMLFormElement>){e.preventDefault();const f=new FormData(e.currentTarget);const v:Visit={id:uid(),date:String(f.get('date')),areaId:String(f.get('areaId')),type:String(f.get('type')),finding:String(f.get('finding')),action:String(f.get('action')),next:String(f.get('next')),latitude:visitGps?.latitude,longitude:visitGps?.longitude,gpsAccuracy:visitGps?.accuracy,photoDataUrl:visitPhoto??undefined};update('visits',[v,...db.visits]);setVisitGps(null);setVisitPhoto(null);setVisitForm(false);notify('Visita registrada no diário.')}
 function submitRoutine(e:FormEvent<HTMLFormElement>){e.preventDefault();const f=new FormData(e.currentTarget);const start=String(f.get('next'));const r:Routine={id:uid(),title:String(f.get('title')),areaId:String(f.get('areaId')),interval:Number(f.get('interval'))||7,next:start,active:true};update('routines',[r,...db.routines]);setRoutineForm(false);notify('Rotina adicionada ao plano.')}
 function submitStock(e:FormEvent<HTMLFormElement>){e.preventDefault();const f=new FormData(e.currentTarget);const s:Stock={id:uid(),name:String(f.get('name')),unit:String(f.get('unit')),qty:Number(f.get('qty'))||0,minimum:Number(f.get('minimum'))||0};update('stock',[s,...db.stock]);setStockForm(false);notify('Material cadastrado.')}
 function finishRoutine(r:Routine){update('routines',db.routines.map(x=>x.id===r.id?{...x,next:addDays(today(),x.interval)}:x));notify('Rotina concluída. Próxima data calculada.')}
 function saveQuote(){const area=Number(calcArea),depth=Number(calcDepth),margin=1+Number(calcMargin)/100;const volume=area*(depth/100)*margin;const subtotal=Number(calcHours)*Number(calcLabor)+Number(calcOther);const total=subtotal*(1+Number(calcMarkup)/100);const item={id:uid(),name:quoteName,created:today(),area,volume:Number(volume.toFixed(2)),total:Number(total.toFixed(2)),hours:Number(calcHours),labor:Number(calcLabor),markup:Number(calcMarkup)};setQuotes(old=>[item,...old]);markCloudDirty('quotes',item.id);setQuoteSaved(true);notify('Estimativa guardada no histórico deste aparelho.')}
 const statsArea=db.areas.reduce((s,a)=>s+a.size,0)
 const nextJobs=[...openJobs].sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999')).slice(0,5)
 const overdueJobs=openJobs.filter(j=>j.due&&j.due<today())
 const resultVolume=Number(calcArea)*(Number(calcDepth)/100)*(1+Number(calcMargin)/100)
 const plantCount=Number(calcLength)>0&&Number(calcWidth)>0?Math.max(0,(Math.floor(Number(calcLength)/Math.max(.01,Number(calcSpacing)))+1)*(Math.floor(Number(calcWidth)/Math.max(.01,Number(calcSpacing)))+1)):0
 const irrigationMinutes=Number(calcRate)>0?Number(calcDepth)/Number(calcRate)*60:0
 const quoteSubtotal=Number(calcHours)*Number(calcLabor)+Number(calcOther)
 const quoteTotal=quoteSubtotal*(1+Number(calcMarkup)/100)
 const dueJobs=overdueJobs.length
 return <div className="app-shell">
  <aside className={'sidebar '+(mobileNav?'mobile-open':'')}>
   <div className="brand"><div className="brand-symbol"><Sprout size={23}/></div><div><strong>VerdeOS</strong><span>GESTÃO DE ÁREAS VERDES</span></div><button className="mobile-close icon-btn" onClick={()=>setMobileNav(false)}><X size={18}/></button></div>
   <div className="workspace"><div className="workspace-dot"/> ESPAÇO DE TRABALHO <ChevronDown size={13}/></div>
   {['GESTÃO','CAMPO','OPERAÇÃO','SISTEMA'].map(group=><div className="nav-group" key={group}><div className="nav-label">{group}</div>{nav.filter(n=>n.group===group).map(n=><button key={n.id} className={'nav-item '+(tab===n.id?'selected':'')} onClick={()=>{setTab(n.id);setMobileNav(false)}}><n.icon size={17}/><span>{n.label}</span>{n.id==='servicos'&&openJobs.length>0&&<i>{openJobs.length}</i>}</button>)}</div>)}
   <div className="sidebar-bottom"><div className="local-card"><div className="local-icon"><Cloud size={16}/></div><div><b>Modo local</b><span>Dados salvos neste aparelho</span></div><span className="online-dot"/></div><div className="profile-mini"><div className="avatar">VO</div><div><b>Meu VerdeOS</b><span>{userId?'Conta conectada':'Armazenamento local'}</span></div>{onSignOut&&<button className="signout-mini" onClick={onSignOut} title="Sair da conta">Sair</button>}<span className="version">v2.3.0</span></div></div>
  </aside>
  {mobileNav&&<button className="scrim" aria-label="Fechar menu" onClick={()=>setMobileNav(false)}/>}
  <main className="main-area">
   <header className="topbar"><div className="top-left"><button className="mobile-menu icon-btn" onClick={()=>setMobileNav(true)}><Menu size={20}/></button><div className="breadcrumb">VerdeOS <span>/</span> <b>{nav.find(n=>n.id===tab)?.label}</b></div></div><div className="top-right"><div className="today-chip"><CalendarDays size={15}/>{new Date().toLocaleDateString('pt-BR',{day:'2-digit',month:'short',year:'numeric'})}</div>{userId&&<button className="cloud-sync-button" disabled={cloudBusy} onClick={()=>{if(!cloudReady&&localWorkspaceHasData(db,quotes)&&currentSyncUser()!==userId)setMigrationPrompt(true);else void runCloudSync()}} title="Sincronizar agora"><Cloud size={16}/><span>{cloudBusy?'Sincronizando':cloudState}</span></button>}<button className="icon-btn" title="Exportar backup" onClick={()=>void exportData()}><Download size={18}/></button><button className="top-avatar" title="VerdeOS">VO</button></div></header>
   <div className="page-content">
    {tab==='inicio'&&<section>
     <div className="welcome-row"><div><div className="overline">PAINEL OPERACIONAL</div><h1>Visão geral</h1><p>Acompanhe suas áreas, serviços e próximas manutenções em um só lugar.</p></div><button className="btn btn-primary" onClick={()=>setJobForm(true)}><Plus size={17}/> Nova ordem de serviço</button></div>
     <div className="hero-panel"><div className="hero-copy"><span className="hero-tag"><Leaf size={13}/> INTELIGÊNCIA PARA O VERDE</span><h2>O jardim bem cuidado<br/>começa no planejamento.</h2><p>Organize o trabalho, registre o que acontece no campo e tome decisões com histórico — não no improviso.</p><button className="hero-link" onClick={()=>setTab('areas')}>Cadastrar primeira área <ArrowRight size={15}/></button></div><div className="hero-art"><div className="sun-disc"/><div className="hill hill-back"/><div className="hill hill-front"/><div className="plant-art"><span/><span/><span/><i/></div><div className="plant-art plant-two"><span/><span/><span/><i/></div></div></div>
     <div className="metric-grid"><Metric icon={MapPin} label="Áreas cadastradas" value={String(db.areas.length)} sub={num(statsArea)+' m² monitorados'} tone="green"/><Metric icon={ClipboardList} label="Serviços em aberto" value={String(openJobs.length)} sub={dueJobs?dueJobs+' atrasados':'Nenhum serviço atrasado'} tone="blue"/><Metric icon={CalendarDays} label="Manutenções vencidas" value={String(dueRoutines.length)} sub="Rotinas que precisam de atenção" tone="amber"/><Metric icon={CheckCircle2} label="Serviços concluídos" value={String(completed)} sub="Histórico de execução" tone="violet"/></div>
     {(dueJobs>0||dueRoutines.length>0||lowStock.length>0)&&<div className="alert-strip"><AlertTriangle size={18}/><div><b>Atenção operacional</b><span>{[dueJobs?dueJobs+' serviço(s) atrasado(s)':null,dueRoutines.length?dueRoutines.length+' manutenção(ões) vencida(s)':null,lowStock.length?lowStock.length+' material(is) abaixo do mínimo':null].filter(Boolean).join(' · ')}</span></div><button onClick={()=>setTab(dueRoutines.length?'rotinas':lowStock.length?'estoque':'servicos')}>Ver pendências <ArrowRight size={14}/></button></div>}
     <div className="dashboard-grid"><div className="surface"><div className="surface-head"><div><h3>Próximos serviços</h3><p>Ordens de serviço por prazo</p></div><button className="text-action" onClick={()=>setTab('servicos')}>Ver todas <ArrowRight size={14}/></button></div>{nextJobs.length===0?<Empty icon={ClipboardList} title="Nenhum serviço planejado" text="Crie uma ordem para organizar a próxima atividade." action="Criar ordem" onClick={()=>setJobForm(true)}/>:<div className="job-preview">{nextJobs.map(j=><div className="preview-row" key={j.id}><div className="preview-icon"><Shovel size={17}/></div><div className="preview-main"><b>{j.title}</b><span>{areaName(j.areaId)} · {j.hours?j.hours+' h estimadas':'Sem estimativa de horas'}</span></div><div className="preview-end"><StatusPill status={j.status}/><small>{dateLabel(j.due)}</small></div></div>)}</div>}</div>
      <div className="surface"><div className="surface-head"><div><h3>Radar de manutenção</h3><p>Rotinas que pedem acompanhamento</p></div><button className="text-action" onClick={()=>setTab('rotinas')}>Abrir plano <ArrowRight size={14}/></button></div>{dueRoutines.length===0?<Empty icon={CalendarDays} title="Tudo em dia" text="Cadastre rotinas para não depender da memória." action="Criar rotina" onClick={()=>setRoutineForm(true)}/>:<div className="routine-preview">{dueRoutines.slice(0,4).map(r=><div className="routine-row" key={r.id}><span className="routine-mark"><Activity size={15}/></span><div><b>{r.title}</b><small>{areaName(r.areaId)} · vencida em {dateLabel(r.next)}</small></div><button className="round-check" onClick={()=>finishRoutine(r)} title="Marcar como concluída"><Check size={15}/></button></div>)}</div>}</div></div>
     <div className="bottom-grid"><div className="surface"><div className="surface-head"><div><h3>Atividade recente</h3><p>Últimos registros de campo</p></div><button className="text-action" onClick={()=>setTab('campo')}>Diário de campo <ArrowRight size={14}/></button></div>{db.visits.length===0?<p className="empty-inline">Os registros de visita aparecerão aqui quando você começar a usar o diário de campo.</p>:db.visits.slice(0,4).map(v=><div className="activity-row" key={v.id}><span className="activity-dot"/><div><b>{v.type} · {areaName(v.areaId)}</b><small>{dateLabel(v.date)} — {v.finding.slice(0,100)||'Sem observação'}</small></div></div>)}</div><div className="surface quick-panel"><div className="surface-head"><div><h3>Acesso rápido</h3><p>Ferramentas para o dia a dia</p></div></div><button onClick={()=>setTab('calculadoras')}><Ruler size={17}/><span><b>Calcular materiais</b><small>Solo, grama, cobertura e mudas</small></span><ArrowRight size={15}/></button><button onClick={()=>setTab('campo')}><FileText size={17}/><span><b>Registrar visita</b><small>Observações e ações de campo</small></span><ArrowRight size={15}/></button><button onClick={()=>setTab('estoque')}><Package size={17}/><span><b>Conferir materiais</b><small>Estoque e alertas de reposição</small></span><ArrowRight size={15}/></button></div></div>
    </section>}
    {tab==='servicos'&&<section><PageHead over="GESTÃO OPERACIONAL" title="Ordens de serviço" desc="Planeje atividades, defina prioridades e acompanhe a execução." action={<button className="btn btn-primary" onClick={()=>setJobForm(true)}><Plus size={16}/> Nova ordem</button>}/><div className="toolbar"><div className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar serviço, área ou status..."/></div><span className="muted-small">{filteredJobs.length} registro(s)</span></div>{filteredJobs.length===0?<Empty icon={ClipboardList} title="Nenhuma ordem encontrada" text="Crie uma ordem de serviço para começar a organizar o trabalho." action="Criar ordem" onClick={()=>setJobForm(true)}/>:<div className="surface table-surface"><div className="table-wrap"><table><thead><tr><th>Atividade</th><th>Área</th><th>Prazo</th><th>Prioridade</th><th>Status</th><th>Horas</th><th></th></tr></thead><tbody>{filteredJobs.map(j=><tr key={j.id}><td><b>{j.title}</b><small>{j.notes||'Sem observações'}</small></td><td>{areaName(j.areaId)}</td><td>{dateLabel(j.due)}</td><td><Priority value={j.priority}/></td><td><select className="status-select" value={j.status} onChange={e=>changeJob(j.id,{status:e.target.value as Status})}><option>Planejada</option><option>Em andamento</option><option>Concluída</option></select></td><td>{j.hours?j.hours+' h':'—'}</td><td><button className="icon-btn danger-hover" title="Excluir ordem" onClick={()=>{if(confirm('Excluir esta ordem de serviço?'))update('jobs',db.jobs.filter(x=>x.id!==j.id))}}><Trash2 size={16}/></button></td></tr>)}</tbody></table></div></div>}</section>}
    {tab==='areas'&&<section><PageHead over="CADASTRO E INVENTÁRIO" title="Áreas verdes" desc="Mapeie jardins, canteiros e gramados para relacionar serviços e histórico." action={<button className="btn btn-primary" onClick={()=>setAreaForm(true)}><Plus size={16}/> Cadastrar área</button>}/><div className="area-summary"><div><span>Áreas registradas</span><b>{db.areas.length}</b></div><div><span>Área total cadastrada</span><b>{num(statsArea)} m²</b></div><div><span>Serviços associados</span><b>{db.jobs.length}</b></div></div>{db.areas.length===0?<Empty icon={MapPin} title="Seu mapa de áreas começa aqui" text="Cadastre cada jardim, canteiro, gramado ou setor. Depois associe ordens e registros de campo." action="Cadastrar primeira área" onClick={()=>setAreaForm(true)}/>:<div className="area-grid">{db.areas.map(a=><article className="area-card" key={a.id}><div className="area-card-top"><span className="area-symbol"><Flower2 size={20}/></span><button className="icon-btn danger-hover" onClick={()=>{if(confirm('Excluir área? Os registros já feitos permanecerão, mas ficarão sem vínculo.')){update('areas',db.areas.filter(x=>x.id!==a.id))}}}><Trash2 size={15}/></button></div><div className="area-type">{a.kind}</div><h3>{a.name}</h3><div className="area-size">{num(a.size)} <small>m²</small></div><div className="area-facts"><span><SunIcon/> {a.light}</span><span><Droplets size={14}/> {a.irrigation}</span></div>{a.notes&&<p>{a.notes}</p>}{typeof a.latitude==='number'&&typeof a.longitude==='number'&&<a className="gps-map-link" href={'https://www.google.com/maps?q='+a.latitude+','+a.longitude} target="_blank" rel="noreferrer"><MapPin size={13}/> Abrir localização no mapa</a>}<div className="area-card-foot"><span>{db.jobs.filter(j=>j.areaId===a.id&&j.status!=='Concluída').length} serviço(s) aberto(s)</span><button onClick={()=>{setVisitForm(true);setTab('campo')}}>Registrar visita <ArrowRight size={13}/></button></div></article>)}</div>}</section>}
    {tab==='campo'&&<section><PageHead over="ROTINA DE CAMPO" title="Diário de campo" desc="Documente o que encontrou, o que fez e o que precisa ser acompanhado." action={<button className="btn btn-primary" onClick={()=>setVisitForm(true)}><Plus size={16}/> Nova visita</button>}/><div className="field-guide"><div className="guide-icon"><Activity size={21}/></div><div><b>Regra de ouro do diagnóstico</b><p>Separe o que você observou daquilo que acredita ser a causa. Registre evidências antes de decidir uma intervenção.</p></div></div>{db.visits.length===0?<Empty icon={FileText} title="Nenhuma visita registrada" text="Use o diário para criar histórico de cada área e comparar a evolução ao longo do tempo." action="Registrar primeira visita" onClick={()=>setVisitForm(true)}/>:<div className="timeline">{db.visits.map(v=><article className="visit-card" key={v.id}><div className="visit-date">{dateLabel(v.date)}</div><div className="visit-content"><div className="visit-heading"><div><span className="area-type">{v.type}</span><h3>{areaName(v.areaId)}</h3></div><button className="icon-btn danger-hover" onClick={()=>{if(confirm('Excluir registro?'))update('visits',db.visits.filter(x=>x.id!==v.id))}}><Trash2 size={15}/></button></div><div className="visit-block"><b>Observação</b><p>{v.finding||'Não informado'}</p></div><div className="visit-block"><b>Ação realizada</b><p>{v.action||'Não informado'}</p></div>{v.photoDataUrl&&<img className="visit-photo" src={v.photoDataUrl} alt="Foto anexada à visita de campo"/>}{v.next&&<div className="visit-next"><CalendarDays size={14}/> Acompanhar: {v.next}</div>}{typeof v.latitude==='number'&&typeof v.longitude==='number'&&<a className="gps-map-link" href={'https://www.google.com/maps?q='+v.latitude+','+v.longitude} target="_blank" rel="noreferrer"><MapPin size={13}/> Ver ponto registrado no mapa</a>}</div></article>)}</div>}</section>}
    {tab==='calculadoras'&&<section><PageHead over="PLANEJAMENTO TÉCNICO" title="Calculadoras de campo" desc="Faça estimativas iniciais para reduzir desperdício e planejar compras e mão de obra."/><div className="calc-layout"><div className="calc-menu">{[['solo','Volume de solo','🪴'],['grama','Grama e cobertura','🌱'],['mudas','Quantidade de mudas','🌿'],['irrigacao','Tempo de irrigação','💧'],['orcamento','Orçamento de serviço','🧾']].map(([id,label,emoji])=><button key={id} className={calc===id?'active':''} onClick={()=>{setCalc(id);setQuoteSaved(false)}}><span>{emoji}</span>{label}<ArrowRight size={14}/></button>)}</div><div className="surface calculator">
      {calc==='solo'&&<><CalcTitle icon={Shovel} title="Volume de substrato ou terra" desc="Estime o volume para preencher uma área com uma camada de profundidade definida."/><div className="input-grid"><Field label="Área (m²)"><input type="number" min="0" value={calcArea} onChange={e=>setCalcArea(e.target.value)}/></Field><Field label="Profundidade (cm)"><input type="number" min="0" value={calcDepth} onChange={e=>setCalcDepth(e.target.value)}/></Field><Field label="Margem para perdas (%)"><input type="number" min="0" value={calcMargin} onChange={e=>setCalcMargin(e.target.value)}/></Field></div><ResultBox label="Volume estimado com margem" value={num(resultVolume)+' m³'} note={'Equivale a aproximadamente '+num(resultVolume*1000)+' litros. Confirme nível, compactação e especificação do material antes da compra.'}/></>}
      {calc==='grama'&&<><CalcTitle icon={TreePine} title="Área e quantidade de grama" desc="Calcule a área geométrica e acrescente margem de recorte configurável."/><div className="input-grid"><Field label="Comprimento (m)"><input type="number" min="0" value={calcLength} onChange={e=>setCalcLength(e.target.value)}/></Field><Field label="Largura (m)"><input type="number" min="0" value={calcWidth} onChange={e=>setCalcWidth(e.target.value)}/></Field><Field label="Margem para recortes (%)"><input type="number" min="0" value={calcMargin} onChange={e=>setCalcMargin(e.target.value)}/></Field></div><ResultBox label="Área com margem" value={num(Number(calcLength)*Number(calcWidth)*(1+Number(calcMargin)/100))+' m²'} note={'Área geométrica: '+num(Number(calcLength)*Number(calcWidth))+' m². Ajuste a margem ao formato, perdas e padrão de fornecimento.'}/></>}
      {calc==='mudas'&&<><CalcTitle icon={Sprout} title="Estimativa de quantidade de mudas" desc="Estimativa em malha regular. Não substitui o desenho do canteiro nem a recomendação da espécie."/><div className="input-grid"><Field label="Comprimento (m)"><input type="number" min="0" value={calcLength} onChange={e=>setCalcLength(e.target.value)}/></Field><Field label="Largura (m)"><input type="number" min="0" value={calcWidth} onChange={e=>setCalcWidth(e.target.value)}/></Field><Field label="Espaçamento entre mudas (m)"><input type="number" min=".01" step=".05" value={calcSpacing} onChange={e=>setCalcSpacing(e.target.value)}/></Field></div><ResultBox label="Estimativa de mudas" value={String(plantCount)+' unidades'} note="A fórmula considera distribuição em linhas e colunas com base no espaçamento. Desconte bordas, caminhos e áreas não plantáveis; confirme o porte adulto." /></>}
      {calc==='irrigacao'&&<><CalcTitle icon={Droplets} title="Tempo estimado de irrigação" desc="Converte lâmina de água desejada em tempo, usando a taxa de aplicação informada."/><div className="input-grid"><Field label="Lâmina desejada (mm)"><input type="number" min="0" value={calcDepth} onChange={e=>setCalcDepth(e.target.value)}/></Field><Field label="Taxa de aplicação (mm/h)"><input type="number" min=".01" step=".1" value={calcRate} onChange={e=>setCalcRate(e.target.value)}/></Field></div><ResultBox label="Tempo teórico" value={num(irrigationMinutes)+' minutos'} note="Use uma taxa medida no próprio sistema (teste de pluviometria). Infiltração, declividade, vento e uniformidade podem exigir ajuste ou ciclos." /></>}
      {calc==='orcamento'&&<><CalcTitle icon={Wallet} title="Composição de orçamento" desc="Monte uma estimativa transparente a partir das horas, custo de mão de obra, materiais e margem."/><div className="field full"><label>Nome do serviço</label><input value={quoteName} onChange={e=>setQuoteName(e.target.value)}/></div><div className="input-grid"><Field label="Horas estimadas"><input type="number" min="0" value={calcHours} onChange={e=>setCalcHours(e.target.value)}/></Field><Field label="Custo/hora (R$)"><input type="number" min="0" value={calcLabor} onChange={e=>setCalcLabor(e.target.value)}/></Field><Field label="Materiais, deslocamento e outros (R$)"><input type="number" min="0" value={calcOther} onChange={e=>setCalcOther(e.target.value)}/></Field><Field label="Acréscimo sobre custo (%)"><input type="number" min="0" value={calcMarkup} onChange={e=>setCalcMarkup(e.target.value)}/></Field></div><div className="quote-breakdown"><div><span>Mão de obra</span><b>{money(Number(calcHours)*Number(calcLabor))}</b></div><div><span>Outros custos</span><b>{money(Number(calcOther))}</b></div><div><span>Subtotal</span><b>{money(quoteSubtotal)}</b></div><div className="quote-total"><span>Preço estimado</span><b>{money(quoteTotal)}</b></div></div><button className="btn btn-primary" onClick={saveQuote}><Check size={16}/> Guardar estimativa</button>{quoteSaved&&<span className="saved-note">Estimativa salva no histórico local.</span>}<div className="quote-history"><b>Estimativas salvas neste aparelho</b>{quotes.length===0?<small>Nenhuma estimativa guardada ainda.</small>:quotes.slice(0,5).map(q=><div key={q.id}><span>{q.name} · {dateLabel(q.created)}</span><strong>{money(q.total)}</strong></div>)}</div><p className="helper-note">É uma ferramenta de composição, não uma tabela de preço de mercado. Inclua tributos, encargos, riscos, descarte e demais custos aplicáveis à sua operação.</p></>}
     </div></div><div className="disclaimer"><AlertTriangle size={16}/><span>As calculadoras fornecem estimativas matemáticas. Verifique as condições reais do local, especificações dos fornecedores e orientação técnica antes de comprar ou executar.</span></div></section>}
    {tab==='rotinas'&&<section><PageHead over="PREVENÇÃO E CONTINUIDADE" title="Plano de manutenção" desc="Crie rotinas por área e receba alertas de vencimento no painel." action={<button className="btn btn-primary" onClick={()=>setRoutineForm(true)}><Plus size={16}/> Nova rotina</button>}/><div className="routine-summary"><div><b>{db.routines.filter(r=>r.active).length}</b><span>Rotinas ativas</span></div><div><b>{dueRoutines.length}</b><span>Vencidas hoje ou antes</span></div><div><b>{db.routines.filter(r=>r.active&&r.next>today()).length}</b><span>Programadas</span></div></div>{db.routines.length===0?<Empty icon={CalendarDays} title="Monte seu calendário de cuidados" text="Cadastre tarefas recorrentes como inspeção de irrigação, revisão de gramados ou vistoria de canteiros." action="Criar rotina" onClick={()=>setRoutineForm(true)}/>:<div className="surface routine-table">{db.routines.map(r=><div className="routine-line" key={r.id}><div className="routine-date"><b>{new Date(r.next+'T12:00:00').getDate()}</b><span>{new Date(r.next+'T12:00:00').toLocaleDateString('pt-BR',{month:'short'})}</span></div><div className="routine-info"><b>{r.title}</b><span>{areaName(r.areaId)} · a cada {r.interval} dia(s)</span></div><span className={r.next<=today()?'due-tag':'planned-tag'}>{r.next<=today()?'Vencida':'Programada'}</span><button className="btn btn-soft" onClick={()=>finishRoutine(r)}><Check size={15}/> Concluir</button><button className="icon-btn danger-hover" onClick={()=>{if(confirm('Excluir esta rotina?'))update('routines',db.routines.filter(x=>x.id!==r.id))}}><Trash2 size={15}/></button></div>)}</div>}</section>}
    {tab==='estoque'&&<section><PageHead over="CONTROLE DE INSUMOS" title="Materiais e estoque" desc="Registre materiais, acompanhe quantidades e identifique necessidade de reposição." action={<button className="btn btn-primary" onClick={()=>setStockForm(true)}><Plus size={16}/> Novo material</button>}/><div className="stock-alert">{lowStock.length>0?<><AlertTriangle size={17}/><span><b>{lowStock.length} item(ns) abaixo do mínimo.</b> Revise a necessidade de reposição antes do próximo serviço.</span></>:<><CheckCircle2 size={17}/><span><b>Sem alertas de estoque.</b> Os itens cadastrados estão acima do mínimo definido.</span></>}</div>{db.stock.length===0?<Empty icon={Package} title="Seu controle de materiais começa aqui" text="Cadastre insumos e ferramentas de consumo, defina estoque mínimo e atualize as quantidades após cada serviço." action="Cadastrar material" onClick={()=>setStockForm(true)}/>:<div className="surface table-surface"><div className="table-wrap"><table><thead><tr><th>Material</th><th>Quantidade</th><th>Mínimo</th><th>Situação</th><th>Atualizar saldo</th><th></th></tr></thead><tbody>{db.stock.map(s=><tr key={s.id}><td><b>{s.name}</b><small>Unidade: {s.unit}</small></td><td>{num(s.qty)} {s.unit}</td><td>{num(s.minimum)} {s.unit}</td><td>{s.qty<=s.minimum?<span className="due-tag">Repor</span>:<span className="planned-tag">Normal</span>}</td><td><div className="qty-control"><button onClick={()=>update('stock',db.stock.map(x=>x.id===s.id?{...x,qty:Math.max(0,x.qty-1)}:x))}>−</button><button onClick={()=>update('stock',db.stock.map(x=>x.id===s.id?{...x,qty:x.qty+1}:x))}>+</button></div></td><td><button className="icon-btn danger-hover" onClick={()=>{if(confirm('Excluir material?'))update('stock',db.stock.filter(x=>x.id!==s.id))}}><Trash2 size={15}/></button></td></tr>)}</tbody></table></div></div>}</section>}
    {tab==='documentos'&&<section><PageHead over="CONHECIMENTO TÉCNICO" title="Base técnica" desc="Documentação de referência versionada no GitHub. O app organiza a operação; os documentos aprofundam a técnica." action={<a className="btn btn-outline" href={repoUrl} target="_blank" rel="noreferrer"><ArrowDownToLine size={16}/> Repositório</a>}/><div className="docs-grid">{docs.map(d=><a className="doc-card" href={repoUrl+'/blob/main/'+d.path} target="_blank" rel="noreferrer" key={d.path}><div className="doc-icon"><d.icon size={20}/></div><div><b>{d.title}</b><p>{d.desc}</p><span>Documento técnico <ArrowRight size={13}/></span></div></a>)}</div><div className="surface backup-panel"><div className="backup-icon"><Download size={21}/></div><div><h3>Seus dados são seus</h3><p>Exporte fichas, áreas, serviços, rotinas e estoque em um arquivo JSON. Importe esse arquivo em outro aparelho para restaurar seus dados.</p><div className="backup-actions"><button className="btn btn-primary" onClick={()=>void exportData()}><Download size={15}/> Exportar backup</button><button className="btn btn-outline" onClick={()=>importRef.current?.click()}><Upload size={15}/> Importar backup</button><input ref={importRef} type="file" accept="application/json,.json" hidden onChange={e=>importData(e.target.files?.[0])}/><button className="text-danger" onClick={clearData}>Apagar dados locais</button></div></div></div><div className="privacy-note"><HardHat size={17}/><span><b>Privacidade e limites da versão atual:</b> os dados são armazenados apenas neste navegador. Não há login, sincronização em nuvem ou colaboração entre usuários nesta versão. Faça backups regulares e evite inserir dados pessoais sensíveis de clientes.</span></div></section>}
    {tab==='configuracoes'&&<section><PageHead over="SISTEMA E PREFERÊNCIAS" title="Configurações" desc="Controle a aparência, permissões, privacidade e proteção dos seus registros."/><div className="settings-grid"><article className="surface settings-card"><div className="settings-heading"><div className="settings-icon"><Sun size={19}/></div><div><h3>Aparência e uso</h3><p>Adapte a interface ao seu ambiente de trabalho.</p></div></div><div className="settings-row"><div><b>Tema do aplicativo</b><small>Escolha a aparência mais confortável.</small></div><div className="settings-actions"><button className={'btn '+(preferences.theme==='light'?'btn-primary':'btn-outline')} onClick={()=>setPreferences(p=>({...p,theme:'light'}))}><Sun size={15}/> Claro</button><button className={'btn '+(preferences.theme==='dark'?'btn-primary':'btn-outline')} onClick={()=>setPreferences(p=>({...p,theme:'dark'}))}><Moon size={15}/> Escuro</button></div></div><div className="settings-row"><div><b>Interface compacta</b><small>Reduz espaçamentos para mostrar mais informação.</small></div><button className={'settings-toggle '+(preferences.compact?'active':'')} role="switch" aria-checked={preferences.compact} onClick={()=>setPreferences(p=>({...p,compact:!p.compact}))}>{preferences.compact?'Ativada':'Desativada'}</button></div><div className="settings-row"><div><b>Resposta tátil</b><small>Vibração leve após ações importantes no Android.</small></div><button className={'settings-toggle '+(preferences.haptics?'active':'')} role="switch" aria-checked={preferences.haptics} onClick={()=>setPreferences(p=>({...p,haptics:!p.haptics}))}>{preferences.haptics?'Ativada':'Desativada'}</button></div></article><article className="surface settings-card"><div className="settings-heading"><div className="settings-icon"><ShieldCheck size={19}/></div><div><h3>Permissões do aparelho</h3><p>Nenhuma permissão é solicitada automaticamente na abertura.</p></div></div><div className="settings-row"><div><b><CameraIcon size={15}/> Câmera</b><small>Status: {permissions.camera}</small></div><button className="btn btn-outline" disabled={permissionBusy||!isNativeAndroid()} onClick={()=>void requestCameraPermission()}>Solicitar acesso</button></div><div className="settings-row"><div><b><MapPin size={15}/> Localização</b><small>Status: {permissions.location}</small></div><button className="btn btn-outline" disabled={permissionBusy||!isNativeAndroid()} onClick={()=>void requestLocationPermission()}>Solicitar acesso</button></div><button className="text-action" onClick={()=>void refreshPermissions()}><Activity size={14}/> Atualizar status das permissões</button><p className="settings-note">A localização só é usada quando você solicita a marcação de um local. A câmera só é acionada quando você escolhe adicionar uma foto.</p></article><article className="surface settings-card"><div className="settings-heading"><div className="settings-icon"><Database size={19}/></div><div><h3>Dados e cópias de segurança</h3><p>Proteja seus registros antes de trocar ou formatar o aparelho.</p></div></div><div className="settings-row"><div><b>Exportar cópia de segurança</b><small>Áreas, serviços, diário, rotinas, materiais e estimativas.</small></div><button className="btn btn-primary" onClick={()=>void exportData()}><Download size={15}/> Exportar</button></div><div className="settings-row"><div><b>Restaurar uma cópia</b><small>Importa um arquivo JSON VerdeOS e substitui os dados locais.</small></div><button className="btn btn-outline" onClick={()=>importRef.current?.click()}><Upload size={15}/> Importar</button><input ref={importRef} type="file" accept="application/json,.json" hidden onChange={e=>importData(e.target.files?.[0])}/></div><div className="settings-row"><div><b>Apagar dados locais</b><small>Esta ação é irreversível sem uma cópia de segurança.</small></div><button className="btn btn-outline danger-hover" onClick={clearData}><Trash2 size={15}/> Apagar</button></div></article><article className="surface settings-card"><div className="settings-heading"><div className="settings-icon"><Cloud size={19}/></div><div><h3>Conta e sincronização</h3><p>Estado atual do armazenamento e da conexão.</p></div></div><div className="settings-row"><div><b>Armazenamento</b><small>{userId?'Conta conectada':'Somente neste aparelho'}</small></div><span className="settings-status">{userId?cloudState:'Local'}</span></div>{userId&&<div className="settings-row"><div><b>Sincronizar agora</b><small>Envia alterações pendentes e busca registros remotos.</small></div><button className="btn btn-outline" disabled={cloudBusy} onClick={()=>void runCloudSync()}><RefreshCw size={15}/> {cloudBusy?'Sincronizando':'Sincronizar'}</button></div>}<div className="settings-row"><div><b>Versão instalada</b><small>VerdeOS para Android · 2.3.0</small></div><span className="settings-status">Em evolução</span></div><p className="settings-note">Fotos do diário permanecem neste aparelho e entram no backup local. A sincronização de fotos entre aparelhos ainda não está habilitada.</p></article></div><div className="privacy-note"><HardHat size={17}/><span><b>Privacidade:</b> os dados locais são armazenados no espaço privado do aplicativo, mas ainda não têm criptografia própria no banco local. Guarde backups em local seguro e não registre informações pessoais desnecessárias.</span></div></section>}
   </div>
   <footer className="app-footer"><span><span className="footer-leaf">✳</span> VerdeOS <span>·</span> Ferramentas para cuidar melhor das áreas verdes</span><span>Dados locais neste aparelho · <a href={repoUrl} target="_blank" rel="noreferrer">Código e documentos no GitHub</a></span></footer>
  </main>
  {jobForm&&<Modal title="Nova ordem de serviço" subtitle="Defina o que precisa ser feito e quando." close={()=>setJobForm(false)}><form onSubmit={submitJob} className="modal-form"><Field label="Nome da atividade"><input name="title" required placeholder="Ex.: Replantio do canteiro frontal"/></Field><Field label="Área relacionada"><select name="areaId" defaultValue=""><option value="">Sem área vinculada</option>{db.areas.map(a=><option value={a.id} key={a.id}>{a.name}</option>)}</select></Field><div className="form-two"><Field label="Prazo"><input name="due" type="date" defaultValue={today()}/></Field><Field label="Prioridade"><select name="priority"><option>Normal</option><option>Alta</option><option>Urgente</option><option>Baixa</option></select></Field></div><Field label="Horas estimadas"><input name="hours" type="number" min="0" step=".5" placeholder="Ex.: 3"/></Field><Field label="Observações"><textarea name="notes" rows={3} placeholder="Materiais, etapas, cuidados e detalhes..."/></Field><ModalActions cancel={()=>setJobForm(false)}/></form></Modal>}
  {areaForm&&<Modal title="Cadastrar área verde" subtitle="Crie um cadastro para relacionar serviços e histórico." close={()=>setAreaForm(false)}><form onSubmit={submitArea} className="modal-form"><Field label="Nome da área"><input name="name" required placeholder="Ex.: Jardim da entrada"/></Field><div className="form-two"><Field label="Tipo"><select name="kind"><option>Jardim</option><option>Canteiro</option><option>Gramado</option><option>Área esportiva</option><option>Arborização</option><option>Viveiro</option><option>Outro</option></select></Field><Field label="Área aproximada (m²)"><input name="size" type="number" min="0" step=".1" placeholder="Ex.: 85"/></Field></div><div className="form-two"><Field label="Luminosidade"><select name="light"><option>Sol pleno</option><option>Meia-sombra</option><option>Sombra</option><option>Variável</option><option>Não avaliada</option></select></Field><Field label="Irrigação"><select name="irrigation"><option>Manual</option><option>Aspersão</option><option>Gotejamento</option><option>Sem sistema</option><option>Não avaliada</option></select></Field></div><Field label="Observações do local"><textarea name="notes" rows={3} placeholder="Espécies predominantes, drenagem, restrições de acesso..."/></Field><div className="gps-capture"><button type="button" className="btn btn-outline" disabled={gpsBusy} onClick={()=>captureGps("area")}><MapPin size={15}/>{gpsBusy?'Obtendo GPS…':areaGps?'Atualizar localização':'Marcar localização pelo GPS'}</button>{areaGps&&<small>Localização salva · {areaGps.latitude.toFixed(6)}, {areaGps.longitude.toFixed(6)} · precisão ±{Math.round(areaGps.accuracy)} m</small>}</div><ModalActions cancel={()=>{setAreaGps(null);setAreaForm(false)}}/></form></Modal>}
  {visitForm&&<Modal title="Registrar visita de campo" subtitle="Registre evidências e intervenções sem confundir observação com diagnóstico." close={()=>{setVisitPhoto(null);setVisitGps(null);setVisitForm(false)}}><form onSubmit={submitVisit} className="modal-form"><div className="form-two"><Field label="Data"><input name="date" type="date" defaultValue={today()} required/></Field><Field label="Área"><select name="areaId" defaultValue=""><option value="">Sem área vinculada</option>{db.areas.map(a=><option value={a.id} key={a.id}>{a.name}</option>)}</select></Field></div><Field label="Tipo de visita"><select name="type"><option>Inspeção</option><option>Plantio</option><option>Manutenção</option><option>Irrigação</option><option>Gramado</option><option>Poda</option><option>Ocorrência</option></select></Field><Field label="O que foi observado?"><textarea name="finding" rows={3} placeholder="Descreva sinais e condições que você realmente viu..." required/></Field><Field label="O que foi feito?"><textarea name="action" rows={3} placeholder="Intervenção, ferramenta, material ou decisão tomada..."/></Field><Field label="O que precisa acompanhar?"><textarea name="next" rows={2} placeholder="Ex.: verificar pegamento das mudas na próxima visita."/></Field><div className="gps-capture"><button type="button" className="btn btn-outline" disabled={permissionBusy} onClick={()=>void capturePhoto()}><CameraIcon size={15}/>{visitPhoto?'Refazer foto':'Adicionar foto do local'}</button>{visitPhoto&&<img className="visit-photo-preview" src={visitPhoto} alt="Prévia da foto do local"/>}<button type="button" className="btn btn-outline" disabled={gpsBusy} onClick={()=>captureGps("visit")}><MapPin size={15}/>{gpsBusy?'Obtendo GPS…':visitGps?'Atualizar localização':'Anexar localização desta visita'}</button>{visitGps&&<small>Coordenadas registradas · precisão ±{Math.round(visitGps.accuracy)} m</small>}</div><ModalActions cancel={()=>{setVisitGps(null);setVisitForm(false)}}/></form></Modal>}
  {routineForm&&<Modal title="Nova rotina de manutenção" subtitle="Programe uma atividade recorrente por área." close={()=>setRoutineForm(false)}><form onSubmit={submitRoutine} className="modal-form"><Field label="Atividade"><input name="title" required placeholder="Ex.: Inspeção do sistema de irrigação"/></Field><Field label="Área"><select name="areaId" defaultValue=""><option value="">Todas / sem vínculo</option>{db.areas.map(a=><option value={a.id} key={a.id}>{a.name}</option>)}</select></Field><div className="form-two"><Field label="Repetir a cada (dias)"><input name="interval" type="number" min="1" defaultValue="7" required/></Field><Field label="Próxima execução"><input name="next" type="date" defaultValue={today()} required/></Field></div><ModalActions cancel={()=>setRoutineForm(false)}/></form></Modal>}
  {stockForm&&<Modal title="Cadastrar material" subtitle="Defina unidade, saldo atual e limite mínimo de reposição." close={()=>setStockForm(false)}><form onSubmit={submitStock} className="modal-form"><Field label="Nome do material"><input name="name" required placeholder="Ex.: Adubo orgânico"/></Field><div className="form-two"><Field label="Unidade"><select name="unit"><option>un</option><option>kg</option><option>saco</option><option>L</option><option>m³</option><option>m²</option><option>rolo</option></select></Field><Field label="Quantidade atual"><input name="qty" type="number" min="0" step=".1" defaultValue="0"/></Field></div><Field label="Estoque mínimo"><input name="minimum" type="number" min="0" step=".1" defaultValue="0"/></Field><ModalActions cancel={()=>setStockForm(false)}/></form></Modal>}
  {migrationPrompt&&<div className="modal-backdrop"><div className="modal cloud-migration"><div className="modal-head"><div><h2>{accountMismatch?'Esta instalação pertence a outra conta':'Seus dados já estão neste aparelho'}</h2><p>{accountMismatch?'Para proteger os dados da conta anterior, não vou abrir esses registros automaticamente. Faça um backup e escolha explicitamente se deseja copiá-los para esta conta ou substituí-los pelos dados da nuvem.':'Antes de sincronizar, escolha como deseja iniciar seu espaço na nuvem. Um backup será exportado antes da migração.'}</p></div></div><div className="migration-options"><button className="btn btn-primary" disabled={cloudBusy} onClick={()=>void runCloudSync(true,false)}><Upload size={16}/> Migrar estes registros para a nuvem</button><button className="btn btn-outline" disabled={cloudBusy} onClick={async()=>{try{await exportData(true);void runCloudSync(false,true)}catch(err){notify(err instanceof Error?err.message:'Backup não confirmado.')}}}><Cloud size={16}/> Substituir pelos dados da nuvem</button>{!accountMismatch&&<button className="migration-later" disabled={cloudBusy} onClick={()=>setMigrationPrompt(false)}>Continuar somente neste aparelho por enquanto</button>}</div><small>Se o espaço na nuvem já tiver registros, a migração será interrompida para evitar sobrescrever informações. O backup local continua preservado.</small></div></div>}
  {cloudConflicts.length>0&&<div className="cloud-conflict-note" role="status"><AlertTriangle size={15}/><span>{cloudConflicts.length} registro(s) mudaram em mais de um aparelho.</span><button onClick={()=>void resolveSyncConflicts('cloud')}>Usar nuvem</button><button onClick={()=>void resolveSyncConflicts('local')}>Manter este aparelho</button></div>}
  {toast&&<div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
 </div>
}
function GoogleMark(){return <svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.74 7.18l7.72 5.99c4.5-4.15 7.06-10.26 7.06-17.64Z"/><path fill="#FBBC05" d="M10.53 28.59A14.5 14.5 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.54 2.56 10.78l7.97-6.19Z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.81l-7.72-5.99c-2.14 1.45-4.87 2.3-8.19 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/></svg>}
function Metric({icon:Icon,label,value,sub,tone}:{icon:any;label:string;value:string;sub:string;tone:string}){return <div className="metric-card"><div className={'metric-icon '+tone}><Icon size={18}/></div><span>{label}</span><b>{value}</b><small>{sub}</small></div>}
function PageHead({over,title,desc,action}:{over:string;title:string;desc:string;action?:ReactNode}){return <div className="page-head"><div><div className="overline">{over}</div><h1>{title}</h1><p>{desc}</p></div>{action}</div>}
function Empty({icon:Icon,title,text,action,onClick}:{icon:any;title:string;text:string;action:string;onClick:()=>void}){return <div className="empty-state"><div className="empty-icon"><Icon size={23}/></div><h3>{title}</h3><p>{text}</p><button className="btn btn-primary" onClick={onClick}><Plus size={15}/>{action}</button></div>}
function StatusPill({status}:{status:Status}){return <span className={'status-pill '+(status==='Concluída'?'done':status==='Em andamento'?'progressing':'planned')}>{status}</span>}
function Priority({value}:{value:string}){return <span className={'priority '+value.toLowerCase()}><i/>{value}</span>}
function Field({label,children}:{label:string;children:ReactNode}){return <label className="field"><span>{label}</span>{children}</label>}
function Modal({title,subtitle,close,children}:{title:string;subtitle:string;close:()=>void;children:ReactNode}){return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)close()}}><div className="modal"><div className="modal-head"><div><h2>{title}</h2><p>{subtitle}</p></div><button className="icon-btn" onClick={close}><X size={19}/></button></div>{children}</div></div>}
function ModalActions({cancel}:{cancel:()=>void}){return <div className="modal-actions"><button type="button" className="btn btn-outline" onClick={cancel}>Cancelar</button><button type="submit" className="btn btn-primary"><Check size={15}/> Salvar registro</button></div>}
function CalcTitle({icon:Icon,title,desc}:{icon:any;title:string;desc:string}){return <div className="calc-title"><div className="calc-title-icon"><Icon size={21}/></div><div><h3>{title}</h3><p>{desc}</p></div></div>}
function ResultBox({label,value,note}:{label:string;value:string;note:string}){return <div className="result-box"><span>{label}</span><b>{value}</b><p>{note}</p></div>}
function SunIcon(){return <span className="sun-icon">☼</span>}
export default App
