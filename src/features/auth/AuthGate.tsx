import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { ArrowRight, Building2, ChevronDown, Leaf, LoaderCircle, LogOut, ShieldCheck } from 'lucide-react'
import { useAuth } from './AuthProvider'
import { listMyWorkspaces, type WorkspaceSummary, type WorkspaceType } from '../workspaces/workspaceService'
import { MainApp } from '../../App'
import { supabase } from '../../lib/supabase/client'
import './auth.css'

type Screen = 'login' | 'signup' | 'forgot'

function exportLegacyData() {
  try {
    const data = localStorage.getItem('verdeos-data-v2')
    const quotes = localStorage.getItem('verdeos-quotes')
    if (!data && !quotes) return false
    const payload = {
      app: 'Arboris Verde',
      version: 2,
      exportedAt: new Date().toISOString(),
      data: data ? JSON.parse(data) : {},
      quotes: quotes ? JSON.parse(quotes) : [],
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `arboris-verde-backup-legado-${new Date().toISOString().slice(0, 10)}.json`
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    return true
  } catch {
    return false
  }
}

function AuthPanel() {
  const { signIn, signUp, sendPasswordReset, updatePassword, passwordRecovery } = useAuth()
  const [screen, setScreen] = useState<Screen>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [workspaceName, setWorkspaceName] = useState('')
  const [workspaceType, setWorkspaceType] = useState<WorkspaceType>('individual')
  const [privacyAccepted, setPrivacyAccepted] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  const run = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    setNotice('')
    try {
      if (passwordRecovery) {
        if (newPassword.length < 8) throw new Error('Use uma senha com pelo menos 8 caracteres.')
        await updatePassword(newPassword)
        setNotice('Senha atualizada. Entre novamente com a nova senha.')
        setScreen('login')
        setPassword('')
        setNewPassword('')
      } else if (screen === 'login') {
        await signIn(email, password)
      } else if (screen === 'signup') {
        if (!fullName.trim()) throw new Error('Informe seu nome.')
        if (password.length < 8) throw new Error('Use uma senha com pelo menos 8 caracteres.')
        if (!privacyAccepted) throw new Error('Para criar sua conta, leia e aceite a Política de Privacidade.')
        const result = await signUp({ email, password, fullName, workspaceName, workspaceType, privacyAcceptedAt: new Date().toISOString() })
        if (result.needsEmailConfirmation) {
          setNotice('Conta criada. Confirme seu e-mail pelo link enviado antes de entrar.')
        } else {
          setNotice('Conta criada. Carregando seus espaços de trabalho…')
        }
      } else {
        await sendPasswordReset(email)
        setNotice('Se o endereço estiver cadastrado, você receberá as instruções para redefinir a senha.')
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível concluir a solicitação.')
    } finally {
      setBusy(false)
    }
  }

  const changeScreen = (next: Screen) => {
    setError('')
    setNotice('')
    setScreen(next)
    if (next !== 'signup') setPrivacyAccepted(false)
  }

  return <main className="auth-page">
    <section className="auth-card" aria-labelledby="auth-title">
      <div className="auth-brand"><span><Leaf size={24}/></span><div><strong>Arboris Verde</strong><small>GESTÃO PROFISSIONAL DE ÁREAS VERDES</small></div></div>
      <div className="auth-intro">
        <span className="auth-kicker"><ShieldCheck size={14}/> ACESSO PROTEGIDO</span>
        <h1 id="auth-title">{passwordRecovery ? 'Crie uma nova senha' : screen === 'signup' ? 'Crie sua conta' : screen === 'forgot' ? 'Recuperar acesso' : 'Bem-vindo de volta'}</h1>
        <p>{passwordRecovery ? 'Escolha uma senha nova para proteger sua conta.' : screen === 'signup' ? 'Sua conta terá um espaço de trabalho próprio.' : screen === 'forgot' ? 'Enviaremos instruções para o e-mail informado, se ele estiver cadastrado.' : 'Entre para acessar seus espaços de trabalho e seus registros.'}</p>
      </div>
      <form className="auth-form" onSubmit={run}>
        {passwordRecovery ? <>
          <label>Nova senha<input type="password" autoComplete="new-password" minLength={8} required value={newPassword} onChange={e=>setNewPassword(e.target.value)} /></label>
        </> : <>
          {screen === 'signup' && <>
            <label>Nome completo<input autoComplete="name" required value={fullName} onChange={e=>setFullName(e.target.value)} /></label>
            <label>Nome do espaço de trabalho<input placeholder="Ex.: Minha empresa de paisagismo" value={workspaceName} onChange={e=>setWorkspaceName(e.target.value)} /></label>
            <label>Tipo de espaço<select value={workspaceType} onChange={e=>setWorkspaceType(e.target.value as WorkspaceType)}><option value="individual">Profissional autônomo</option><option value="company">Empresa</option><option value="condominium">Condomínio</option><option value="club">Clube</option></select></label>
            <label className="privacy-consent"><input type="checkbox" required checked={privacyAccepted} onInvalid={e=>e.currentTarget.setCustomValidity('Para criar sua conta, marque a concordância com a Política de Privacidade.')} onChange={e=>{e.currentTarget.setCustomValidity('');setPrivacyAccepted(e.target.checked)}} /><span>Li e concordo com a <a href={`${import.meta.env.BASE_URL}politica-de-privacidade.html`} target="_blank" rel="noreferrer">Política de Privacidade</a>.</span></label>
          </>}
          <label>E-mail<input type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} /></label>
          {screen !== 'forgot' && <label>Senha<input type="password" autoComplete={screen === 'signup' ? 'new-password' : 'current-password'} minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} /></label>}
        </>}
        {error && <p className="auth-message error" role="alert">{error}</p>}
        {notice && <p className="auth-message success" role="status">{notice}</p>}
        <button className="auth-submit" type="submit" disabled={busy}>
          {busy ? <LoaderCircle className="spin" size={17}/> : <ArrowRight size={17}/>}
          {busy ? 'Aguarde…' : passwordRecovery ? 'Atualizar senha' : screen === 'signup' ? 'Criar conta' : screen === 'forgot' ? 'Enviar instruções' : 'Entrar'}
        </button>
      </form>
      {!passwordRecovery && <div className="auth-links">
        {screen === 'login' && <><button onClick={()=>changeScreen('forgot')}>Esqueci minha senha</button><span>Não tem conta? <button onClick={()=>changeScreen('signup')}>Criar conta</button></span></>}
        {screen !== 'login' && <button onClick={()=>changeScreen('login')}>Voltar para entrar</button>}
      </div>}
      <button className="auth-legacy-export" type="button" onClick={()=>{if(!exportLegacyData()) setNotice('Não foram encontrados dados locais antigos para exportar.')}}>Exportar backup dos dados antigos deste aparelho</button>
      <div className="auth-foot"><ShieldCheck size={14}/> Acesso e permissões são validados pelo Supabase e pelas políticas do banco.</div>
      <p className="auth-privacy-link"><a href={`${import.meta.env.BASE_URL}politica-de-privacidade.html`}>Política de Privacidade</a></p>
    </section>
    <aside className="auth-side"><div className="auth-side-art"><div className="auth-orb"/><div className="auth-leaf leaf-one"/><div className="auth-leaf leaf-two"/><div className="auth-leaf leaf-three"/></div><span>PLANEJAR · EXECUTAR · ACOMPANHAR</span><h2>Seu trabalho de campo, organizado.</h2><p>Áreas verdes, serviços, diário de campo e operação em um só lugar.</p></aside>
  </main>
}

export default function AuthGate() {
  const { status, user, signOut, passwordRecovery } = useAuth()
  const [workspaces, setWorkspaces] = useState<WorkspaceSummary[]>([])
  const [loadingWorkspaces, setLoadingWorkspaces] = useState(false)
  const [workspaceError, setWorkspaceError] = useState('')
  const [selectedId, setSelectedId] = useState('')

  const selectionKey = useMemo(() => user ? `verdeos:active-workspace:${user.id}` : '', [user?.id])

  const refreshWorkspaces = useCallback(async () => {
    if (!user || !supabase) return
    setLoadingWorkspaces(true)
    setWorkspaceError('')
    try {
      const items = await listMyWorkspaces(supabase)
      setWorkspaces(items)
      const storedId = localStorage.getItem(`verdeos:active-workspace:${user.id}`) || ''
      setSelectedId(items.some(item => item.id === storedId) ? storedId : '')
    } catch (cause) {
      setWorkspaceError(cause instanceof Error ? cause.message : 'Não foi possível carregar os espaços.')
    } finally {
      setLoadingWorkspaces(false)
    }
  }, [user?.id])

  useEffect(() => {
    if (status === 'authenticated') void refreshWorkspaces()
    else {
      setWorkspaces([])
      setSelectedId('')
    }
  }, [status, refreshWorkspaces])

  const chooseWorkspace = (workspaceId: string) => {
    if (!workspaces.some(item => item.id === workspaceId)) return
    localStorage.setItem(selectionKey, workspaceId)
    setSelectedId(workspaceId)
  }

  const leaveWorkspace = () => {
    localStorage.removeItem(selectionKey)
    setSelectedId('')
  }

  if (status === 'loading') return <div className="auth-loading"><LoaderCircle className="spin" size={24}/> Verificando sessão segura…</div>
  if (status === 'unconfigured') return <main className="auth-page"><section className="auth-card"><div className="auth-brand"><span><Leaf size={24}/></span><div><strong>Arboris Verde</strong><small>CONFIGURAÇÃO NECESSÁRIA</small></div></div><h1>Conecte o ambiente de autenticação</h1><p>O aplicativo não está conectado ao Supabase. Configure as variáveis públicas no ambiente de execução. Nenhuma chave administrativa deve ser usada no cliente.</p><pre>VITE_SUPABASE_URL=…<br/>VITE_SUPABASE_PUBLISHABLE_KEY=…</pre><div className="auth-foot">Os dados locais antigos não serão carregados automaticamente em uma conta.</div><button className="auth-secondary" onClick={()=>{if(!exportLegacyData()) alert('Não foram encontrados dados locais antigos para exportar.')}}>Exportar backup dos dados antigos</button><p className="auth-privacy-link"><a href={`${import.meta.env.BASE_URL}politica-de-privacidade.html`}>Política de Privacidade</a></p></section></main>
  if (status === 'anonymous' || passwordRecovery) return <AuthPanel/>
  if (!user) return <div className="auth-loading"><LoaderCircle className="spin" size={24}/> Validando identidade…</div>
  if (loadingWorkspaces) return <div className="auth-loading"><LoaderCircle className="spin" size={24}/> Carregando seus espaços de trabalho…</div>
  if (workspaceError) return <main className="auth-page"><section className="auth-card"><h1>Não foi possível validar seu acesso</h1><p>{workspaceError}</p><button className="auth-submit" onClick={()=>void refreshWorkspaces()}>Tentar novamente</button><button className="auth-secondary" onClick={()=>void signOut()}>Sair da conta</button><p className="auth-privacy-link"><a href={`${import.meta.env.BASE_URL}politica-de-privacidade.html`}>Política de Privacidade</a></p></section></main>
  if (!workspaces.length) return <main className="auth-page"><section className="auth-card"><h1>Nenhum espaço disponível</h1><p>Sua conta está autenticada, mas não possui uma associação ativa. Um administrador precisa convidar você ou o cadastro precisa ser revisado.</p><button className="auth-submit" onClick={()=>void refreshWorkspaces()}>Atualizar</button><button className="auth-secondary" onClick={()=>void signOut()}>Sair da conta</button><p className="auth-privacy-link"><a href={`${import.meta.env.BASE_URL}politica-de-privacidade.html`}>Política de Privacidade</a></p></section></main>
  if (!selectedId) return <main className="auth-page"><section className="auth-card"><div className="auth-brand"><span><Building2 size={24}/></span><div><strong>Arboris Verde</strong><small>SELEÇÃO DE ORGANIZAÇÃO</small></div></div><h1>Escolha seu espaço de trabalho</h1><p>Se você participa de mais de uma organização, selecione onde deseja operar agora. Os dados locais ficam separados por conta e organização.</p><div className="workspace-options">{workspaces.map(item=><button key={item.id} className="workspace-option" onClick={()=>chooseWorkspace(item.id)}><span><Building2 size={18}/></span><div><b>{item.name}</b><small>{item.workspaceType} · {item.role}</small></div><ChevronDown size={16}/></button>)}</div><button className="auth-secondary" onClick={()=>void signOut()}><LogOut size={16}/> Sair da conta</button><p className="auth-privacy-link"><a href={`${import.meta.env.BASE_URL}politica-de-privacidade.html`}>Política de Privacidade</a></p></section></main>
  const active = workspaces.find(item => item.id === selectedId)
  if (!active) return <div className="auth-loading">Validando espaço de trabalho…</div>
  return <MainApp key={`${user?.id}:${active.id}`} workspace={active} userId={user.id} onSwitchWorkspace={leaveWorkspace} onSignOut={()=>void signOut()}/>
}
