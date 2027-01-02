import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Banca } from './Banca'
import { Conversa } from './Conversa'
import { Entregaveis } from './Entregaveis'
import { Luz } from './Luz'
import { PainelDoSim } from './PainelDoSim'
import { MetalButton } from './components/metal-button'
import ProgressMetricCard from './components/ui/progress-metric-card'
import { Cerebro, Cliente, Feira, Gatilhos, Mapa, Perguntas, Virada, Visao } from './Secoes'
import { MITOS, PERFIS, QUIZ, TRAVAS } from './dados'
import { FONTES } from './fontes'
import { enviaContato } from './wix'

type Campos = { nome: string; zap: string; trava: string; aceite: boolean }
type Guardado = { respostas?: number[]; campos?: Campos }
type Hot = { snapshot?: (f: () => Guardado) => void; ready?: (f: (d: Guardado) => void) => void }
const VAZIO: Campos = { nome: '', zap: '', trava: '', aceite: false }

export default function App() {
  const [respostas, setRespostas] = useState<number[]>([])
  const [campos, setCampos] = useState<Campos>(VAZIO)
  // guarda o que foi digitado quando a página atualiza
  const agora = useRef<Guardado>({})
  agora.current = { respostas, campos }
  useEffect(() => {
    const hot = (window as unknown as { claude?: { hot?: Hot } }).claude?.hot
    hot?.snapshot?.(() => agora.current)
    hot?.ready?.(d => { if (d?.respostas) setRespostas(d.respostas); if (d?.campos) setCampos(d.campos) })
  }, [])
  return (
    <>
      <Luz />
      <div className="abre" aria-hidden="true"><p>Você decidiu entrar aqui.</p><p><em>Sabe dizer por quê?</em></p></div>
      <header className="topo"><a className="topo__marca" href="#inicio">A ciência do sim</a><nav aria-label="Principal"><a href="#painel">O painel</a><a href="#conversa">A conversa</a><a href="#cerebro">O cérebro</a><a href="#recebe">O que você recebe</a></nav><a className="topo__cta" href="#lista">Entrar na lista</a></header>
      <main>
        <section id="inicio" className="hero" data-g="1">
          <p className="hero__olho">Vendas</p>
          <h1>A ciência por trás do <em>sim</em></h1>
          <p>Aprenda tudo sobre ciência e comportamento de vendas.</p>
          <MetalButton href="#teste">Descobrir como eu vendo</MetalButton>
        </section>
        <section id="painel" className="faixa" data-g=".22"><div className="dentro"><h2>Por dentro de um sim</h2><p className="sub">Oito experimentos e um desafio. Mexa em tudo.</p><PainelDoSim /></div></section>
        <section id="conversa" className="faixa faixa--larga" data-g=".08">
          <div className="conversa__topo"><h2>Tudo muda no “vou pensar”</h2><div><p className="sub">Antes de querer, o cliente tem medo de ficar sem. Depois de querer, ele tem medo de errar.</p><p className="sub">Escolha o que o vendedor faz e passe o dedo pela conversa.</p></div></div>
          <Conversa /><p className="nota">Os valores são uma ilustração, não uma medição.</p></section>
        <Cerebro />
        <Virada />
        <Cliente />
        <Gatilhos />
        <Datas />
        <Mitos />
        <Banca />
        <section id="teste" className="faixa" data-g="0"><div className="bloco bloco--lima quadro"><div className="quadro__txt"><h2>Como você vende?</h2><p>Quer descobrir? Vem comigo. São seis perguntas rápidas e, no fim, você vê o seu jeito de vender.</p></div><Teste r={respostas} set={setRespostas} /></div></section>
        <Entregaveis />
        <Feira />
        <Visao />
        <section className="faixa fim" data-g="0"><Mapa /><div id="lista" className="dentro lado">
          <div><h2>Você já leu o mapa. Agora venha <em>andar.</em></h2><p className="sub">Isto não é um curso. É um mapa. E o próximo passo é um treinamento ao vivo em que você vende, erra, recebe correção na hora e tenta de novo. Depois, quatro semanas de acompanhamento.</p></div>
          <Lista c={campos} set={setCampos} /></div></section>
        <Perguntas />
      </main>
      <footer className="dentro rodape">
        <details><summary>Fontes</summary><ul>{FONTES.map(([t, u]) => <li key={u}><a href={u}>{t}</a></li>)}</ul></details>
        <details><summary>Privacidade</summary><p>Seu nome, seu WhatsApp e sua resposta servem só para falar com você sobre o treinamento. Você pode sair da lista e pedir para apagar seus dados quando quiser.</p></details>
        <p>A ciência por trás do sim</p>
      </footer>
    </>
  )
}

const CALENDARIO = [{ value: 14.47, date: 'Dia das Mães, maio' }, { value: 2.84, date: 'Namorados, junho' }, { value: 8.52, date: 'Dia dos Pais, agosto' }, { value: 9.27, date: 'Crianças, outubro' }, { value: 103.7, date: 'Natal, dezembro' }]
const bi = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
function Datas() {
  const [ano, setAno] = useState(true)
  return (
    <section id="datas" className="faixa" data-g="0"><div className="bloco bloco--claro"><h2>As datas que mais vendem</h2><div className="lado">
      <div><h3>O Natal vale mais de sete Dias das Mães</h3><p className="sub">“Não posso errar com quem eu amo.” Cada data mexe com um medo diferente.</p><p className="nota">Projeções da CNC para o varejo brasileiro em 2026.</p></div>
      <ProgressMetricCard title="R$ bilhões por data" data={CALENDARIO} theme="dark" defaultView="bar" valueFormatter={bi} percent={ano ? '7,2x' : '12,2x'} delta={ano ? '7,2x' : '12,2x'} deltaLabel={ano ? 'o Dia das Mães' : 'o Dia dos Pais'} period="As cinco datas" periodOptions={[{ label: 'As cinco datas' }, { label: 'Segundo semestre', points: 3 }]} onPeriodChange={o => setAno(!o.points)} className="datas" />
    </div></div></section>
  )
}

function Mitos() {
  const [n, set] = useState(0), [disse, setDisse] = useState<boolean | null>(null), [certas, setCertas] = useState(0)
  const m = MITOS[n]
  const responde = (v: boolean) => { setDisse(v); if (v === m[1]) setCertas(c => c + 1) }
  return (
    <section id="ciencia" className="faixa" data-g=".5"><div className="bloco bloco--quiz"><div className="quiz__topo"><p className="quiz__selo">Quiz</p><p>Responda rápido</p><div className="quiz__pts" aria-hidden="true">{MITOS.map((_, i) => <i key={i} className={i < n ? 'foi' : i === n ? 'on' : ''} />)}</div></div><h2 className="meio">É ciência ou é conversa?</h2>
      <div className="jogo">{n < MITOS.length
        ? <><p className="jogo__n">{n + 1} de {MITOS.length}</p><p className="jogo__f">“{m[0]}”</p><div aria-live="polite">{disse === null ? <div className="jogo__b"><button type="button" onClick={() => responde(true)}>É ciência</button><button type="button" onClick={() => responde(false)}>É conversa</button></div> : <><p className="jogo__r"><b>{disse === m[1] ? 'Acertou.' : 'Essa engana muita gente.'} {m[1] ? 'É ciência.' : 'É conversa.'}</b> {m[2]}</p><div className="jogo__b"><button type="button" onClick={() => { set(n + 1); setDisse(null) }}>{n + 1 < MITOS.length ? 'Próxima' : 'Ver resultado'}</button></div></>}</div></>
        : <><p className="jogo__f">Você acertou {certas} de {MITOS.length}</p><div className="jogo__b"><button type="button" onClick={() => { set(0); setCertas(0) }}>Jogar de novo</button></div></>}</div>
    </div></section>
  )
}

function Teste({ r, set }: { r: number[]; set: (r: number[]) => void }) {
  const [copiado, setCopiado] = useState('')
  const titulo = useRef<HTMLHeadingElement>(null), tocou = useRef(false)
  const vai = (n: number[]) => { tocou.current = true; setCopiado(''); set(n) }
  useEffect(() => { if (tocou.current) titulo.current?.focus({ preventScroll: true }) }, [r.length])
  if (r.length < QUIZ.length) {
    const [p, ops] = QUIZ[r.length]
    return <div className="teste"><div className="teste__prog" aria-hidden="true">{QUIZ.map((_, i) => <i key={i} className={i <= r.length ? 'on' : ''} />)}</div><h3 ref={titulo} tabIndex={-1}>{p}</h3><div className="teste__ops">{ops.map((o, i) => <button key={o} type="button" onClick={() => vai([...r, i])}>{o}</button>)}</div>{r.length > 0 && <button type="button" className="volta" onClick={() => vai(r.slice(0, -1))}>Voltar</button>}</div>
  }
  const k = PERFIS.map((_, i) => r.filter(x => x === i).length), topo = PERFIS.filter((_, i) => k[i] === Math.max(...k)), nome = topo.map(p => p.nome).join(' e ')
  const frase = `Eu vendo como ${nome}. E você?`
  return (
    <div className="teste">
      <h3 ref={titulo} tabIndex={-1} className="teste__nome">{nome}</h3>
      {topo.map(p => <p key={p.nome} className="teste__txt">{topo.length > 1 && <b>{p.nome}. </b>}{p.texto} <em>Esta semana: {p.semana}</em></p>)}
      <div className="teste__mix">{PERFIS.map((p, i) => <div key={p.nome}><span>{p.nome}</span><i><i style={{ width: `${(k[i] / 6) * 100}%`, background: p.cor }} /></i><span>{k[i]}</span></div>)}</div>
      <div className="teste__acoes"><a className="solido" href="#lista">Treinar isso ao vivo</a><button type="button" className="contorno" onClick={() => navigator.clipboard.writeText(frase).then(() => setCopiado('Copiado'), () => setCopiado(frase))}>{copiado || 'Copiar para compartilhar'}</button></div>
      <button type="button" className="volta" onClick={() => vai([])}>Refazer o teste</button>
      <p className="nota">Ferramenta de reflexão criada para este site. Não é um teste psicológico validado.</p>
    </div>
  )
}

// dentro do Claude ou aberto direto do computador, a página é só uma prévia e não tem para onde enviar
const PREVIA = 'claude' in window || location.protocol === 'file:'
function Lista({ c, set }: { c: Campos; set: (c: Campos) => void }) {
  const [erro, setErro] = useState(''), [pronto, setPronto] = useState(''), [enviando, setEnviando] = useState(false)
  const okRef = useRef<HTMLDivElement>(null)
  useEffect(() => { if (pronto) okRef.current?.focus() }, [pronto])
  const envia = async (e: FormEvent) => {
    e.preventDefault()
    if (enviando) return
    const z = c.zap.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '')
    const er = !c.nome.trim() ? ['Escreva seu nome.', 'nome'] : !/^\d{10,11}$/.test(z) ? ['Confira o WhatsApp: DDD e número.', 'zap'] : !c.trava ? ['Escolha o que mais te trava.', 'trava0'] : !c.aceite ? ['Marque a caixa para a gente poder falar com você.', 'aceite'] : null
    if (er) { setErro(er[0]); document.getElementById(er[1])?.focus(); return }
    if (!PREVIA) {
      setEnviando(true)
      const foi = await enviaContato({ nome: c.nome.trim(), whatsapp: '+55' + z, trava: c.trava }).then(() => true, () => false)
      setEnviando(false)
      if (!foi) { setErro('Não consegui enviar agora. Seus dados continuam aqui: tente de novo em instantes.'); return }
    }
    setPronto(c.nome.trim()); set(VAZIO); setErro('')
  }
  if (pronto) return <div className="lista" ref={okRef} tabIndex={-1}><h3>Pronto, {pronto}.</h3><p>Enquanto o treinamento não chega, comece pela Feira de 7 Dias.</p><a className="solido" href="#feira">Começar o dia 1</a>{PREVIA && <p className="nota">Versão de prévia: este contato não foi salvo nem enviado.</p>}</div>
  return (
    <form className="lista" noValidate onSubmit={envia} onChange={() => setErro('')}>
      <label htmlFor="nome">Como podemos te chamar?</label><input id="nome" autoComplete="given-name" maxLength={80} value={c.nome} onChange={e => set({ ...c, nome: e.target.value })} />
      <label htmlFor="zap">Seu WhatsApp com DDD</label><input id="zap" type="tel" autoComplete="tel-national" placeholder="(11) 90000-0000" maxLength={20} value={c.zap} onChange={e => set({ ...c, zap: e.target.value })} />
      <fieldset><legend>Hoje, o que mais te trava?</legend><div className="lista__chips">{TRAVAS.map((t, i) => <label key={t}><input type="radio" id={`trava${i}`} name="trava" checked={c.trava === t} onChange={() => set({ ...c, trava: t })} /><span>{t}</span></label>)}</div></fieldset>
      <label className="lista__ace"><input type="checkbox" id="aceite" checked={c.aceite} onChange={e => set({ ...c, aceite: e.target.checked })} /><span>Quero receber no WhatsApp informações sobre o treinamento. Posso sair quando quiser.</span></label>
      {erro && <p className="lista__erro" role="alert">{erro}</p>}
      <MetalButton type="submit">{enviando ? 'Enviando…' : 'Quero entrar na lista'}</MetalButton>
      <p className="nota">Entrar na lista não é compra. Você recebe a data, o local e o valor antes de abrir para todos.</p>
    </form>
  )
}
