import { useState, useEffect, useRef, useCallback } from 'react'
import Head from 'next/head'
import s from '../styles/Home.module.css'

// ─── Constants ────────────────────────────────────────────────────────────────
const BUS = ['Graduação Medicina','Graduação Odonto','Pós-Odonto','Pós-Medicina']
const MONTHS = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro']
const SPK   = ['Você','Ana','Carlos','Beatriz','Lucas']
const SPKC  = ['#0C2461','#2563eb','#dc2626','#059669','#d97706']
const ILABELS = { action:'Ação detectada', decision:'Decisão', insight:'Insight', risk:'Risco' }
const NLABELS = { action:'Ação', decision:'Decisão', insight:'Insight', risk:'Risco' }

const DEMO_LINES = [
  [0,'Vamos começar discutindo os resultados do trimestre. Os números estão acima da meta.'],
  [1,'Concordo. Crescimento de 23% superou nossa meta de 18%.'],
  [2,'Precisamos entender o driver. Foi o novo produto ou a campanha de marketing?'],
  [0,'Principalmente o novo produto. A campanha ainda está em otimização.'],
  [3,'Temos risco real no Q3 com o aumento de custos de produção.'],
  [1,'Carlos, você pode preparar um plano de ação até sexta?'],
  [2,'Sim, vou montar três cenários com estimativas de impacto.'],
  [0,'Precisamos definir a estratégia de expansão para o segundo semestre.'],
  [4,'Mapeei três mercados: Sul, Nordeste e entrada internacional em 2026.'],
  [1,'Vamos priorizar o Nordeste. Menor concorrência e margem favorável.'],
  [3,'Concordo, mas precisamos de infraestrutura logística antes.'],
  [0,'Decisão tomada: expansão Nordeste no Q3, investimento logístico em junho.'],
]
const DEMO_INS = [
  {type:'action',  text:'Carlos preparará plano de redução de custos com 3 cenários até sexta-feira'},
  {type:'decision',text:'Expansão priorizada para o Nordeste no terceiro trimestre'},
  {type:'insight', text:'Crescimento de 23% superou meta de 18% — produto novo foi o principal driver'},
  {type:'risk',    text:'Aumento de custos de produção no Q3 pode comprometer margens'},
  {type:'action',  text:'Lucas apresentará análise dos três mercados potenciais'},
]

const pad = (n) => String(n).padStart(2,'0')
const fmt = (s) => `${pad(Math.floor(s/60))}:${pad(s%60)}`
const todayStr = () => new Date().toLocaleDateString('pt-BR',{weekday:'long',year:'numeric',month:'long',day:'numeric'})
const STORE_KEY = 'meetmind_v2'

const INIT = () => ({
  title:'', date:'', bu:'', participants:'',
  lines:[], notes:[], insights:[], ataText:'',
  wordCount:0, locked:false, snapshot:{}, editing:false,
})

// ─── Icons ────────────────────────────────────────────────────────────────────
const Ico = {
  rec:   <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="8"/></svg>,
  pause: <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>,
  play:  <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>,
  stop:  <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="1"/></svg>,
  star:  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2l3 7h7l-5.5 4 2 7L12 16l-6.5 4 2-7L2 9h7z"/></svg>,
  save:  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>,
  doc:   <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
  copy:  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>,
  lock:  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
  edit:  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  trash: <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>,
  eye:   <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
  back:  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>,
  mic:   <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8"/></svg>,
  bulb:  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 1 1 7.072 0l-.548.547A3.374 3.374 0 0 0 14 18.469V19a2 2 0 1 1-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg>,
  pen:   <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  file:  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
  shield:<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  check: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>,
  warn:  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>,
  menu:  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>,
  clock: <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  mic2:  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/></svg>,
  note2: <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/></svg>,
  send:  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg>,
  search:<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function Home() {
  const [mode,       setMode]       = useState('nova')
  const [sub,        setSub]        = useState('live')
  const [mtg,        setMtg]        = useState(INIT)
  const [recording,  setRecording]  = useState(false)
  const [paused,     setPaused]     = useState(false)
  const [secs,       setSecs]       = useState(0)
  const [aiLoading,  setAiLoading]  = useState(false)
  const [chat,       setChat]       = useState([{role:'ai',text:'Olá! Sou seu assistente de reunião. Posso resumir discussões, identificar ações, riscos e insights. Use os atalhos ou escreva sua pergunta.'}])
  const [chatIn,     setChatIn]     = useState('')
  const [noteIn,     setNoteIn]     = useState('')
  const [noteType,   setNoteType]   = useState('action')
  const [history,    setHistory]    = useState([])
  const [fBu,        setFBu]        = useState('')
  const [fMonth,     setFMonth]     = useState('')
  const [fYear,      setFYear]      = useState('')
  const [toast,      setToast]      = useState({show:false,msg:'',type:'success'})
  const [detailId,   setDetailId]   = useState(null)
  const [exporting,  setExporting]  = useState(false)
  const [menuOpen,   setMenuOpen]   = useState(false)

  const timerR  = useRef(null)
  const simR    = useRef(null)
  const demoI   = useRef(0)
  const insI    = useRef(0)
  const secR    = useRef(0)
  const trRef   = useRef(null)
  const inRef   = useRef(null)
  const chatRef = useRef(null)

  useEffect(() => {
    try { setHistory(JSON.parse(localStorage.getItem(STORE_KEY) || '[]')) } catch {}
    setMtg(m => ({ ...m, date: todayStr() }))
  }, [])

  useEffect(() => { if (trRef.current)   trRef.current.scrollTop   = trRef.current.scrollHeight   }, [mtg.lines])
  useEffect(() => { if (inRef.current)   inRef.current.scrollTop   = inRef.current.scrollHeight   }, [mtg.insights])
  useEffect(() => { if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight }, [chat])

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ show: true, msg, type })
    setTimeout(() => setToast(t => ({ ...t, show: false })), 3000)
  }, [])

  const upd = useCallback((patch) => setMtg(m => ({ ...m, ...patch })), [])

  // ── Recording ──────────────────────────────────────────────────────────────
  const runSim = useCallback(() => {
    const i = demoI.current
    if (i >= DEMO_LINES.length) return
    const [si, text] = DEMO_LINES[i]
    demoI.current++
    setMtg(m => ({ ...m, lines: [...m.lines, { speaker: SPK[si], text, color: SPKC[si] }], wordCount: m.wordCount + text.split(' ').length }))
    if (insI.current < DEMO_INS.length && demoI.current % 2 === 0) {
      const ins = DEMO_INS[insI.current++]
      setTimeout(() => setMtg(m => ({ ...m, insights: [...m.insights, ins] })), 900)
    }
    simR.current = setTimeout(runSim, 2400 + Math.random() * 1500)
  }, [])

  const startRec = () => {
    setRecording(true); setPaused(false); secR.current = 0; setSecs(0)
    timerR.current = setInterval(() => { secR.current++; setSecs(secR.current) }, 1000)
    runSim()
  }
  const pauseRec = () => {
    if (!paused) { setPaused(true); clearInterval(timerR.current); clearTimeout(simR.current) }
    else { setPaused(false); timerR.current = setInterval(() => { secR.current++; setSecs(secR.current) }, 1000); runSim() }
  }
  const stopRec = () => { setRecording(false); setPaused(false); clearInterval(timerR.current); clearTimeout(simR.current) }
  const resetRec = () => { clearInterval(timerR.current); clearTimeout(simR.current); setRecording(false); setPaused(false); setSecs(0); secR.current = 0; demoI.current = 0; insI.current = 0 }

  // ── Clear ──────────────────────────────────────────────────────────────────
  const handleClear = () => {
    if (!confirm('Limpar todos os dados da reunião atual? Esta ação não pode ser desfeita.')) return
    resetRec()
    setMtg({ ...INIT(), date: todayStr() })
    setChat([{ role: 'ai', text: 'Olá! Sou seu assistente de reunião. Pronto para uma nova reunião!' }])
    setChatIn(''); setNoteIn(''); setSub('live')
    showToast('Reunião limpa com sucesso.', 'warning')
  }

  // ── Lock ───────────────────────────────────────────────────────────────────
  const handleLock = () => {
    if (!mtg.title) { showToast('Informe o título antes de proteger.', 'error'); return }
    if (!mtg.bu)    { showToast('Selecione a BU antes de proteger.', 'error'); return }
    upd({ locked: true, editing: false, snapshot: { title: mtg.title, date: mtg.date, bu: mtg.bu, participants: mtg.participants } })
    showToast('Dados protegidos com sucesso!')
  }
  const handleUnlock = () => { upd({ locked: false, editing: true }); showToast('Modo edição ativo.', 'warning') }
  const handleCancelEdit = () => {
    setMtg(m => ({ ...m, locked: true, editing: false, title: m.snapshot.title || '', date: m.snapshot.date || '', bu: m.snapshot.bu || '', participants: m.snapshot.participants || '' }))
    showToast('Edição cancelada — dados restaurados.')
  }

  // ── AI ─────────────────────────────────────────────────────────────────────
  const buildCtx = useCallback(() => {
    const tr  = mtg.lines.map(l => `${l.speaker}: ${l.text}`).join('\n')       || 'Sem transcrição.'
    const nt  = mtg.notes.map(n => `[${n.type.toUpperCase()}] ${n.text}`).join('\n') || 'Sem anotações.'
    const ins = mtg.insights.map(i => `[${i.type.toUpperCase()}] ${i.text}`).join('\n')  || 'Sem insights.'
    return `Reunião: ${mtg.title||'Sem título'}\nData: ${mtg.date}\nBU: ${mtg.bu||'—'}\nParticipantes: ${mtg.participants||'—'}\n\nTRANSCRIÇÃO:\n${tr}\n\nANOTAÇÕES:\n${nt}\n\nINSIGHTS:\n${ins}`
  }, [mtg])

  const callAI = useCallback(async (prompt) => {
    setAiLoading(true)
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ system: `Você é MeetMind, assistente inteligente de reuniões. Responda em português de forma clara e profissional.\n\nContexto:\n\n${buildCtx()}`, messages: [{ role: 'user', content: prompt }] }) })
      const d = await r.json()
      if (d.error) throw new Error(d.error)
      return d.text || ''
    } catch (e) { showToast('Erro IA: ' + e.message, 'error'); return null }
    finally { setAiLoading(false) }
  }, [buildCtx, showToast])

  const sendChat = useCallback(async (msg) => {
    const text = (msg || chatIn).trim(); if (!text) return
    setChatIn(''); setChat(c => [...c, { role: 'user', text }])
    const reply = await callAI(text)
    if (reply) setChat(c => [...c, { role: 'ai', text: reply }])
  }, [chatIn, callAI])

  const handleAIInsight = async () => {
    const r = await callAI('Dê um insight rápido e objetivo sobre o que está sendo discutido agora, em uma ou duas frases.')
    if (r) setMtg(m => ({ ...m, insights: [...m.insights, { type: 'insight', text: r }] }))
  }

  const generateAta = async () => {
    const r = await callAI('Gere uma ata formal e profissional em português com as seções: TÍTULO, DATA, BU, PARTICIPANTES, OBJETIVO DA REUNIÃO, PAUTA DISCUTIDA, PRINCIPAIS DECISÕES, AÇÕES DEFINIDAS (com responsável e prazo quando mencionado), RISCOS IDENTIFICADOS, PRÓXIMOS PASSOS, ENCERRAMENTO. Seções em maiúsculas em linha separada. Seja objetivo. Responda SOMENTE com o texto da ata.')
    if (r) upd({ ataText: r })
  }

  // ── Export ─────────────────────────────────────────────────────────────────
  const doExport = async (type) => {
    if (!mtg.ataText) { showToast('Gere a ata antes de exportar.', 'warning'); return }
    setExporting(true)
    try {
      const { exportPDF, exportDOCX } = await import('../lib/exportUtils')
      if (type === 'pdf')  await exportPDF({ ...mtg })
      if (type === 'docx') await exportDOCX({ ...mtg })
      showToast(`${type.toUpperCase()} exportado!`)
    } catch (e) { showToast('Erro ao exportar: ' + e.message, 'error') }
    finally { setExporting(false) }
  }

  // ── Notes ──────────────────────────────────────────────────────────────────
  const addNote = () => {
    if (!noteIn.trim()) return
    if (mtg.locked) { showToast('Desbloqueie para adicionar notas.', 'warning'); return }
    upd({ notes: [...mtg.notes, { type: noteType, text: noteIn.trim() }] })
    setNoteIn('')
  }

  // ── Save ───────────────────────────────────────────────────────────────────
  const saveToHistory = () => {
    if (!mtg.bu)    { showToast('Selecione uma BU.', 'error'); return }
    if (!mtg.title) { showToast('Informe o título.', 'error'); return }
    stopRec()
    const d = new Date()
    const rec = { id: Date.now(), title: mtg.title, bu: mtg.bu, date: mtg.date, participants: mtg.participants || '—', month: d.getMonth() + 1, year: d.getFullYear(), lines: mtg.lines, notes: mtg.notes, insights: mtg.insights, ataText: mtg.ataText, wordCount: mtg.wordCount, duration: secR.current, savedAt: new Date().toISOString() }
    const updated = [rec, ...history]
    setHistory(updated)
    try { localStorage.setItem(STORE_KEY, JSON.stringify(updated)) } catch {}
    handleLock()
    showToast('Reunião salva no histórico!')
  }

  // ── History ────────────────────────────────────────────────────────────────
  const filtered = history.filter(m => {
    if (fBu    && m.bu    !== fBu)                return false
    if (fMonth && m.month !== parseInt(fMonth))   return false
    if (fYear  && m.year  !== parseInt(fYear))    return false
    return true
  })

  const deleteMtg = (id) => {
    if (!confirm('Excluir esta reunião?')) return
    const updated = history.filter(m => m.id !== id)
    setHistory(updated)
    try { localStorage.setItem(STORE_KEY, JSON.stringify(updated)) } catch {}
    if (detailId === id) setDetailId(null)
    showToast('Reunião excluída.', 'warning')
  }

  const detail = detailId ? history.find(m => m.id === detailId) : null
  const hasContent = mtg.title || mtg.bu

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <>
      <Head>
        <title>MeetMind — Assistente de Reuniões</title>
        <meta name="description" content="Assistente inteligente de reuniões com IA"/>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
      </Head>

      <div className={s.shell}>

        {/* TOPBAR */}
        <div className={s.topbar}>
          <div className={s.brand}>
            <div className={s.brandMark}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="4" fill="white"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" stroke="white" strokeWidth="1.5"/></svg>
            </div>
            <span className={s.brandName}>Meet<span>Mind</span></span>
          </div>
          <div className={s.topRight}>
            {recording && <span className={s.timerBadge}>{fmt(secs)}</span>}
            <div className={s.statusPill}>
              <div className={`${s.dot} ${recording ? s.dotRec : s.dotOk}`}/>
              <span>{recording ? (paused ? 'pausado' : 'gravando') : 'pronto'}</span>
            </div>
            <button className={s.hamburger} onClick={() => setMenuOpen(o => !o)}>{Ico.menu}</button>
          </div>
        </div>

        {/* MODE BAR */}
        <div className={`${s.modeBar} ${menuOpen ? s.open : ''}`}>
          {['nova','historico'].map(m => (
            <button key={m} className={`${s.mbtab} ${mode===m ? s.mbtabOn : ''}`} onClick={() => { setMode(m); setMenuOpen(false) }}>
              {m === 'nova' ? 'Nova reunião' : <>Histórico {history.length > 0 && <span className={s.histBadge}>{history.length}</span>}</>}
            </button>
          ))}
          <div className={s.modeSep}/>
          <button className={s.clearBtn} onClick={handleClear}>
            {Ico.trash} Limpar
          </button>
        </div>

        {/* ═══ NOVA REUNIÃO ═══ */}
        {mode === 'nova' && (
          <div className={s.novaView}>

            {/* Meta strip */}
            <div className={`${s.meta} ${mtg.locked ? s.metaLocked : ''}`}>
              {mtg.locked && <div className={s.metaOverlay}/>}
              {[
                {label:'Título',        key:'title',        ph:'Ex: Revisão Q2...', type:'input'},
                {label:'Data',          key:'date',         ph:'',                  type:'input'},
                {label:'BU',            key:'bu',           ph:'',                  type:'select'},
                {label:'Participantes', key:'participants',  ph:'Ana, Carlos...',    type:'input'},
              ].map(f => (
                <div className={s.metaField} key={f.key}>
                  <label className={s.metaLabel}>
                    {f.label}
                    {mtg.locked && <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{opacity:.5}}><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>}
                  </label>
                  {f.type === 'select'
                    ? <select className={s.metaInput} value={mtg[f.key]} onChange={e => upd({[f.key]: e.target.value})} disabled={mtg.locked}>
                        <option value="">Selecione a BU...</option>
                        {BUS.map(b => <option key={b} value={b}>{b}</option>)}
                      </select>
                    : <input className={s.metaInput} value={mtg[f.key]} onChange={e => upd({[f.key]: e.target.value})} placeholder={f.ph} disabled={mtg.locked}/>
                  }
                </div>
              ))}
            </div>

            {/* Security bar */}
            <div className={s.secBar}>
              <div className={`${s.secStatus} ${mtg.locked ? s.secSaved : mtg.editing ? s.secEditing : s.secNeutral}`}>
                {Ico.shield}
                <span>{mtg.locked ? 'Dados protegidos — reunião salva com segurança' : mtg.editing ? 'Modo edição ativo — confirme para proteger novamente' : 'Preencha os dados e clique em "Salvar e proteger"'}</span>
              </div>
              <div className={s.secActions}>
                {!mtg.locked && !mtg.editing && hasContent && <button className={`${s.btn} ${s.btnConfirm}`} onClick={handleLock}>{Ico.lock} Salvar e proteger</button>}
                {mtg.locked  && <button className={`${s.btn} ${s.btnEdit}`} onClick={handleUnlock}>{Ico.edit} Editar dados</button>}
                {mtg.editing && <>
                  <button className={`${s.btn} ${s.btnConfirm}`} onClick={handleLock}>{Ico.lock} Confirmar</button>
                  <button className={`${s.btn} ${s.btnCancel}`}  onClick={handleCancelEdit}>Cancelar</button>
                </>}
              </div>
            </div>

            {/* Sub-tabs */}
            <div className={s.subtabs}>
              {[['live','Ao vivo'],['notas','Anotações'],['ia','Assistente IA'],['ata','Ata']].map(([t,l]) => (
                <button key={t} className={`${s.stab} ${sub===t ? s.stabOn : ''}`} onClick={() => setSub(t)}>{l}</button>
              ))}
            </div>

            {/* ── AO VIVO ── */}
            {sub === 'live' && (
              <div className={s.tabPanel}>
                <div className={s.abar}>
                  {!recording
                    ? <button className={`${s.btn} ${s.btnPrimary}`} onClick={startRec}>{Ico.rec} Iniciar gravação</button>
                    : <>
                        <button className={s.btn} onClick={pauseRec}>{paused ? <>{Ico.play} Continuar</> : <>{Ico.pause} Pausar</>}</button>
                        <button className={`${s.btn} ${s.btnDanger}`} onClick={stopRec}>{Ico.stop} Encerrar</button>
                        <button className={s.btn} onClick={handleAIInsight} disabled={aiLoading}>{Ico.star} Insight IA</button>
                      </>
                  }
                  {(recording || mtg.lines.length > 0) && (
                    <button className={`${s.btn} ${s.btnGold}`} onClick={saveToHistory}>{Ico.save} Salvar reunião</button>
                  )}
                </div>
                <div className={s.split}>
                  {/* Transcrição */}
                  <div className={s.pane}>
                    <div className={s.paneHead}>
                      <span className={s.paneTitle}>Transcrição</span>
                      <span className={s.paneCt}>{mtg.wordCount} palavras</span>
                    </div>
                    <div className={s.paneBody} ref={trRef}>
                      {mtg.lines.length === 0
                        ? <div className={s.empty}>{Ico.mic}<span>Inicie a gravação para ver a transcrição</span></div>
                        : mtg.lines.map((l,i) => (
                            <div key={i} className={s.tline}>
                              <span className={s.spk} style={{background:l.color}}>{l.speaker}</span>
                              <span className={s.ttext}>{l.text}</span>
                            </div>
                          ))
                      }
                    </div>
                  </div>
                  {/* Insights */}
                  <div className={s.pane}>
                    <div className={s.paneHead}>
                      <span className={s.paneTitle}>Insights automáticos</span>
                      <span className={`${s.paneCt} ${s.paneCtGold}`}>{mtg.insights.length} capturados</span>
                    </div>
                    <div className={s.paneBody} ref={inRef}>
                      {mtg.insights.length === 0
                        ? <div className={s.empty}>{Ico.bulb}<span>Insights detectados automaticamente</span></div>
                        : mtg.insights.map((ins,i) => (
                            <div key={i} className={`${s.icard} ${s['icard_'+ins.type]}`}>
                              <div className={`${s.itype} ${s['itype_'+ins.type]}`}>{ILABELS[ins.type]}</div>
                              <div>{ins.text}</div>
                            </div>
                          ))
                      }
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ── ANOTAÇÕES ── */}
            {sub === 'notas' && (
              <div className={s.tabPanel}>
                <div className={s.paneHead} style={{padding:'9px 16px',borderBottom:'1px solid var(--border)',flexShrink:0}}>
                  <span className={s.paneTitle}>Anotações manuais</span>
                  <span className={`${s.paneCt} ${s.paneCtGold}`}>{mtg.notes.length} notas</span>
                </div>
                <div className={s.scrollBody}>
                  {mtg.notes.length === 0
                    ? <div className={s.empty}>{Ico.pen}<span>Adicione ações, decisões e riscos</span></div>
                    : mtg.notes.map((n,i) => (
                        <div key={i} className={s.noteCard}>
                          <span className={`${s.nbadge} ${s['nbadge_'+n.type]}`}>{NLABELS[n.type]}</span>
                          <span>{n.text}</span>
                        </div>
                      ))
                  }
                </div>
                {mtg.locked
                  ? <div className={s.lockedMsg}>{Ico.lock} Dados protegidos. Clique em "Editar dados" para alterações.</div>
                  : <div className={s.noteBar}>
                      <select className={s.noteSelect} value={noteType} onChange={e => setNoteType(e.target.value)}>
                        <option value="action">Ação</option>
                        <option value="decision">Decisão</option>
                        <option value="insight">Insight</option>
                        <option value="risk">Risco</option>
                      </select>
                      <input className={s.noteInput} value={noteIn} onChange={e => setNoteIn(e.target.value)} onKeyDown={e => e.key==='Enter' && addNote()} placeholder="Escreva e pressione Enter..."/>
                      <button className={`${s.btn} ${s.btnPrimary}`} onClick={addNote}>+</button>
                    </div>
                }
              </div>
            )}

            {/* ── ASSISTENTE IA ── */}
            {sub === 'ia' && (
              <div className={s.tabPanel}>
                <div className={s.chips}>
                  {[
                    ['Resumir reunião',    'Resuma os principais pontos discutidos até agora'],
                    ['Ações pendentes',    'Liste todas as ações e responsáveis mencionados'],
                    ['Riscos',             'Identifique riscos e pontos críticos na conversa'],
                    ['Sugerir perguntas',  'Sugira perguntas relevantes para aprofundar a discussão'],
                    ['Próximos passos',    'Qual é o próximo passo mais urgente?'],
                  ].map(([label, prompt]) => (
                    <button key={label} className={s.chip} onClick={() => { setSub('ia'); sendChat(prompt) }}>{label}</button>
                  ))}
                </div>
                <div className={s.chatArea} ref={chatRef}>
                  {chat.map((m,i) => (
                    <div key={i} className={`${s.chatMsg} ${m.role==='user' ? s.chatUser : s.chatAi}`}>
                      <div className={s.bubble}>{m.text}</div>
                    </div>
                  ))}
                  {aiLoading && (
                    <div className={`${s.chatMsg} ${s.chatAi}`}>
                      <div className={s.bubble}><span className={s.typing}><span/><span/><span/></span></div>
                    </div>
                  )}
                </div>
                <div className={s.chatInputRow}>
                  <textarea className={s.chatInput} value={chatIn} onChange={e => setChatIn(e.target.value)} onKeyDown={e => { if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();sendChat()}}} rows={2} placeholder="Pergunte sobre a reunião..."/>
                  <button className={`${s.btn} ${s.btnPrimary}`} onClick={() => sendChat()} disabled={aiLoading} style={{alignSelf:'flex-end',padding:'8px 13px'}}>{Ico.send}</button>
                </div>
              </div>
            )}

            {/* ── ATA ── */}
            {sub === 'ata' && (
              <div className={s.tabPanel}>
                {mtg.locked && mtg.ataText && (
                  <div className={s.lockedMsgBlue}>{Ico.lock} Ata protegida. Clique em "Editar dados" para regenerar.</div>
                )}
                <div className={s.abar}>
                  <button className={`${s.btn} ${s.btnPrimary}`} onClick={generateAta} disabled={aiLoading || (mtg.locked && !!mtg.ataText)}>
                    {Ico.doc} {aiLoading ? 'Gerando...' : 'Gerar ata com IA'}
                  </button>
                  {mtg.ataText && <>
                    <button className={`${s.btn} ${s.btnGold}`}    onClick={() => doExport('pdf')}  disabled={exporting}>{Ico.doc}  {exporting ? 'Exportando...' : 'Exportar PDF'}</button>
                    <button className={`${s.btn} ${s.btnPrimary}`} onClick={() => doExport('docx')} disabled={exporting}>{Ico.doc}  Exportar DOCX</button>
                    <button className={s.btn} onClick={() => navigator.clipboard.writeText(mtg.ataText).then(() => showToast('Ata copiada!'))}>{Ico.copy} Copiar</button>
                  </>}
                </div>
                <div className={s.ataBody}>
                  {!mtg.ataText
                    ? <div className={s.empty}>{Ico.file}<span>Clique em "Gerar ata com IA" para criar a ata formal da reunião</span></div>
                    : <div className={s.ataDoc}>
                        <div className={s.ataHeader}>
                          <div className={s.ataTitle}>{mtg.title || 'Ata de Reunião'}</div>
                          <div className={s.ataMeta}>{mtg.date} · BU: {mtg.bu || '—'} · {mtg.participants || '—'}</div>
                        </div>
                        {mtg.ataText.split('\n').filter(l => l.trim()).map((line,i) => {
                          const isSec = line.match(/^[A-ZÁÉÍÓÚÂÊÔÀÃÕÜ\s]{4,}:?\s*$/) || line.startsWith('#')
                          return isSec
                            ? <div key={i} className={s.ataSectionTitle}>{line.replace(/^#+\s*/,'').replace(/:$/,'')}</div>
                            : <div key={i} className={s.ataText}>{line}</div>
                        })}
                      </div>
                  }
                </div>
              </div>
            )}
          </div>
        )}

        {/* ═══ HISTÓRICO ═══ */}
        {mode === 'historico' && (
          <div className={s.histView}>
            <div className={s.histFilters}>
              <span className={s.filterLabel}>Filtrar por:</span>
              <select className={s.fsel} value={fBu} onChange={e => setFBu(e.target.value)}>
                <option value="">Todas as BUs</option>
                {BUS.map(b => <option key={b} value={b}>{b}</option>)}
              </select>
              <select className={s.fsel} value={fMonth} onChange={e => setFMonth(e.target.value)}>
                <option value="">Todos os meses</option>
                {MONTHS.map((m,i) => <option key={i} value={i+1}>{m}</option>)}
              </select>
              <select className={s.fsel} value={fYear} onChange={e => setFYear(e.target.value)}>
                <option value="">Todos os anos</option>
                {[2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
              </select>
              <button className={`${s.btn} ${s.btnPrimary}`} onClick={() => { setFBu(''); setFMonth(''); setFYear('') }}>Limpar filtros</button>
              {filtered.length > 0 && <span className={s.histCount}>{filtered.length} reunião{filtered.length!==1?'ões':''}</span>}
            </div>

            <div className={s.histList}>
              {detail ? (
                <>
                  <button className={s.btn} onClick={() => setDetailId(null)} style={{marginBottom:12}}>{Ico.back} Voltar ao histórico</button>
                  <div className={s.histCard}>
                    <div className={s.hcTop}><div className={s.hcTitle}>{detail.title}</div><span className={s.hcBu}>{detail.bu}</span></div>
                    <div className={s.hcMeta}>{detail.date} · {detail.participants}</div>
                    {detail.insights.length > 0 && <>
                      <div className={s.detailSec}>Insights capturados</div>
                      {detail.insights.map((ins,i) => (
                        <div key={i} className={`${s.icard} ${s['icard_'+ins.type]}`} style={{marginBottom:6}}>
                          <div className={`${s.itype} ${s['itype_'+ins.type]}`}>{ILABELS[ins.type]}</div>
                          <div>{ins.text}</div>
                        </div>
                      ))}
                    </>}
                    {detail.notes.length > 0 && <>
                      <div className={s.detailSec}>Anotações</div>
                      {detail.notes.map((n,i) => (
                        <div key={i} className={s.noteCard}>
                          <span className={`${s.nbadge} ${s['nbadge_'+n.type]}`}>{NLABELS[n.type]}</span>
                          <span>{n.text}</span>
                        </div>
                      ))}
                    </>}
                    {detail.ataText && <>
                      <div className={s.detailSec}>Ata gerada</div>
                      <div className={s.ataPre}>{detail.ataText}</div>
                    </>}
                  </div>
                </>
              ) : filtered.length === 0 ? (
                <div className={s.empty}>{Ico.search}<span>{history.length === 0 ? 'Nenhuma reunião salva ainda.' : 'Nenhuma reunião encontrada com esses filtros.'}</span></div>
              ) : (
                filtered.map(m => (
                  <div key={m.id} className={s.histCard}>
                    <div className={s.hcTop}><div className={s.hcTitle}>{m.title}</div><span className={s.hcBu}>{m.bu}</span></div>
                    <div className={s.hcMeta}>{m.date} · {m.participants}</div>
                    <div className={s.hcStats}>
                      <span className={s.hcStat}>{Ico.clock} {m.duration ? fmt(m.duration) : '—'}</span>
                      <span className={s.hcStat}>{Ico.mic2} {m.wordCount} palavras</span>
                      <span className={s.hcStat}>{Ico.note2} {m.notes.length} notas</span>
                      <span className={s.hcStat}>{Ico.star} {m.insights.length} insights</span>
                    </div>
                    <div className={s.hcActions}>
                      <button className={`${s.btn} ${s.btnPrimary}`} style={{fontSize:11,padding:'5px 11px'}} onClick={() => setDetailId(m.id)}>{Ico.eye} Ver detalhes</button>
                      <button className={`${s.btn} ${s.btnDanger}`}  style={{fontSize:11,padding:'5px 11px'}} onClick={() => deleteMtg(m.id)}>{Ico.trash} Excluir</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* TOAST */}
      {toast.show && (
        <div className={`${s.toast} ${s['toast_'+toast.type]}`}>
          {toast.type === 'success' ? Ico.check : Ico.warn} {toast.msg}
        </div>
      )}
    </>
  )
}
