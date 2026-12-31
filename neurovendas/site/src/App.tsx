import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Conversa } from './Conversa'
import { Entregaveis } from './Entregaveis'
import { Luz } from './Luz'
import { PainelDoSim } from './PainelDoSim'
import { MetalButton } from './components/metal-button'
import ProgressMetricCard from './components/ui/progress-metric-card'
import { DIAS, FAQ, GATILHOS, MITOS, MUDA, PERFIS, QUIZ, TRAVAS, VIAS } from './dados'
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
          <h1>A ciência por trás do <em>sim</em></h1>
          <p>Isto não é um curso. É um mapa.</p>
          <MetalButton href="#teste">Descobrir como eu vendo</MetalButton>
        </section>
        <section id="painel" className="faixa" data-g=".22"><div className="dentro"><h2>Por dentro de um sim</h2><p className="sub">Oito experimentos e um desafio. Mexa em tudo.</p><PainelDoSim /></div></section>
        <section id="conversa" className="faixa" data-g=".08"><div className="dentro lado">
          <div><h2>Tudo muda no “vou pensar”</h2><p className="sub">Antes de querer, o cliente tem medo de ficar sem. Depois de querer, ele tem medo de errar.</p><p className="sub">Escolha o que o vendedor faz e passe o dedo pela conversa.</p><p className="nota">Os valores são uma ilustração, não uma medição.</p></div>
          <Conversa /></div></section>
        <Cerebro />
        <Virada />
        <section id="cliente" className="faixa" data-g=".2"><div className="dentro"><Cliente /></div></section>
        <Gatilhos />
        <Datas />
        <Mitos />
        <section id="teste" className="faixa" data-g=".6"><div className="dentro"><h2 className="meio">Como você vende?</h2><Teste r={respostas} set={setRespostas} /></div></section>
        <Entregaveis />
        <Feira />
        <section className="faixa" data-g=".15"><div className="dentro lado lado--topo"><h2>Depois que você enxerga, não dá para desver</h2><ul className="muda">{MUDA.map(([a, b]) => <li key={a}><b>{a}</b>{b}</li>)}</ul></div></section>
        <section id="lista" className="faixa fim" data-g="1"><div className="dentro lado">
          <div><h2>Você já leu o mapa. Agora venha <em>andar.</em></h2><p className="sub">Um treinamento ao vivo em que você vende, erra, recebe correção na hora e tenta de novo. Depois, quatro semanas de acompanhamento.</p></div>
          <Lista c={campos} set={setCampos} /></div></section>
        <section className="faixa" data-g=".1"><div className="dentro lado lado--topo"><h2>Perguntas</h2><div>{FAQ.map(([a, b]) => <details key={a}><summary>{a}</summary><p>{b}</p></details>)}</div></div></section>
      </main>
      <footer className="dentro rodape">
        <details><summary>Fontes</summary><ul>{FONTES.map(([t, u]) => <li key={u}><a href={u}>{t}</a></li>)}</ul></details>
        <details><summary>Privacidade</summary><p>Matheus Barros é o responsável pelos dados desta lista. Seu nome, seu WhatsApp e sua resposta servem só para falar com você sobre o treinamento. Você pode sair da lista e pedir para apagar seus dados quando quiser.</p></details>
        <p>A ciência por trás do sim</p>
      </footer>
    </>
  )
}

function Cerebro() {
  const [n, set] = useState(0)
  const v = VIAS[n]
  return (
    <section id="cerebro" className="faixa" data-g=".12"><div className="dentro">
      <h2 className="meio">Todo sim percorre um caminho</h2>
      <div className="cerebro">
        <svg viewBox="40 14 530 450" aria-hidden="true">
          <path className="c" d="M66 250C40 196 66 128 122 100C150 52 226 26 292 40C348 14 430 30 468 76C524 92 562 146 552 206C574 252 548 306 500 316C488 350 446 366 408 352C396 372 372 380 352 372L372 452L322 456L306 366C262 384 206 380 178 344C128 344 84 306 66 250Z" />
          <path className="f" d="M122 100C160 120 150 160 190 166M292 40C280 90 320 100 300 142M468 76C440 110 470 140 430 168M552 206C510 196 500 236 456 226M178 344C200 300 260 320 300 292C350 262 400 290 440 266M66 250C110 240 120 270 160 256M408 352C420 320 460 330 500 316M220 60C230 100 200 110 214 140M380 46C370 86 396 100 380 130" />
          {VIAS.map((p, i) => <g key={p.nome} className={i === n ? 'on' : ''} onClick={() => set(i)}><path className="p" d={p.d} /><circle cx={p.x} cy={p.y} r={i === n ? 14 : 8} /></g>)}
        </svg>
        <div className="cerebro__info" aria-live="polite"><p className="cerebro__frase">“{v.frase}”</p><p>{v.onde}</p><p className="cerebro__virar">{v.virar}</p></div>
      </div>
      <div className="abas" role="group" aria-label="Caminhos">{VIAS.map((p, i) => <button key={p.nome} type="button" aria-pressed={i === n} onClick={() => set(i)}>{p.nome}</button>)}</div>
      <p className="nota meio">Mapa simplificado, com posições aproximadas. O cérebro não tem um botão de compra.</p>
    </div></section>
  )
}

function Virada() {
  const fora = useRef<HTMLElement>(null), card = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches
    const f = () => { const r = fora.current!.getBoundingClientRect(); card.current!.style.setProperty('--p', String(calmo ? 1 : Math.min(1, Math.max(0, (-r.top / (r.height - innerHeight)) * 1.25)))) }
    f()
    addEventListener('scroll', f, { passive: true }); addEventListener('resize', f)
    return () => { removeEventListener('scroll', f); removeEventListener('resize', f) }
  }, [])
  return <section className="virada" ref={fora} data-g=".8"><div><div className="virada__card" ref={card}><h2>Um vendedor entende de pessoas. <em>Não de produtos.</em></h2></div></div></section>
}

const TIPOS = [[['Investigar', 'Preciso ter certeza.', 'Informação clara e comparação honesta.'], ['Buscar segurança', 'E se eu me arrepender?', 'Garantia e contato depois da venda.']], [['Variar', 'Hoje quero outro.', 'Novidade e convite para provar.'], ['Repetir', 'O de sempre.', 'Facilidade e constância.']]]
function Cliente() {
  const [preco, setPreco] = useState(0), [op, setOp] = useState(0)
  const [nome, frase, ajuda] = TIPOS[preco][op]
  const Escolha = ({ t, v, set, a }: { t: string; v: number; set: (n: number) => void; a: string[] }) => <div className="escolha"><span>{t}</span><div className="abas" role="group" aria-label={t}>{a.map((x, i) => <button key={x} type="button" aria-pressed={v === i} onClick={() => set(i)}>{x}</button>)}</div></div>
  return (
    <div className="lado">
      <div><h2>O mesmo cliente compra de quatro jeitos</h2><p className="sub">Muda conforme o que está em jogo. Monte a compra.</p>{Escolha({ t: 'A compra é', v: preco, set: setPreco, a: ['Cara', 'Barata'] })}{Escolha({ t: 'As opções são', v: op, set: setOp, a: ['Diferentes', 'Parecidas'] })}</div>
      <div className="tipo" aria-live="polite"><div className="tipo__mapa" aria-hidden="true">{[0, 1, 2, 3].map(i => <i key={i} className={i === preco * 2 + op ? 'on' : ''} />)}</div><p className="tipo__frase">“{frase}”</p><h3>{nome}</h3><p>{ajuda}</p><p className="nota">Baseado no modelo de Henry Assael.</p></div>
    </div>
  )
}

function Gatilhos() {
  const [n, set] = useState(0)
  return (
    <section className="faixa" data-g=".1"><div className="dentro"><h2>Seis coisas que mexem com a decisão</h2>
      <div className="sanfona">{GATILHOS.map(([t, a, b], i) => <button key={t} type="button" aria-expanded={i === n} onClick={() => set(i)}><b>{t}</b><span hidden={i !== n}>{a}<em>{b}</em></span></button>)}</div>
    </div></section>
  )
}

const CALENDARIO = [{ value: 14.47, date: 'Dia das Mães, maio' }, { value: 2.84, date: 'Namorados, junho' }, { value: 8.52, date: 'Dia dos Pais, agosto' }, { value: 9.27, date: 'Crianças, outubro' }, { value: 103.7, date: 'Natal, dezembro' }]
const bi = (n: number) => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
function Datas() {
  const [ano, setAno] = useState(true)
  return (
    <section className="faixa" data-g=".2"><div className="dentro lado">
      <div><h2>O Natal vale mais de sete Dias das Mães</h2><p className="sub">“Não posso errar com quem eu amo.” Cada data mexe com um medo diferente.</p><p className="nota">Projeções da CNC para o varejo brasileiro em 2026.</p></div>
      <ProgressMetricCard title="R$ bilhões por data" data={CALENDARIO} theme="dark" defaultView="bar" valueFormatter={bi} percent={ano ? '7,2x' : '12,2x'} delta={ano ? '7,2x' : '12,2x'} deltaLabel={ano ? 'o Dia das Mães' : 'o Dia dos Pais'} period="As cinco datas" periodOptions={[{ label: 'As cinco datas' }, { label: 'Segundo semestre', points: 3 }]} onPeriodChange={o => setAno(!o.points)} className="datas" />
    </div></section>
  )
}

function Mitos() {
  const [n, set] = useState(0), [disse, setDisse] = useState<boolean | null>(null), [certas, setCertas] = useState(0)
  const m = MITOS[n]
  const responde = (v: boolean) => { setDisse(v); if (v === m[1]) setCertas(c => c + 1) }
  return (
    <section id="ciencia" className="faixa" data-g=".3"><div className="dentro"><h2 className="meio">É ciência ou é conversa?</h2>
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

const CHAVE = 'feira-7-dias'
function Feira() {
  const [ok, set] = useState<number[]>(() => { try { return JSON.parse(localStorage.getItem(CHAVE) || '[]') } catch { return [] } })
  const troca = (i: number) => { const n = ok.includes(i) ? ok.filter(x => x !== i) : [...ok, i]; set(n); try { localStorage.setItem(CHAVE, JSON.stringify(n)) } catch { /* sem armazenamento, vale só nesta visita */ } }
  return (
    <section id="feira" className="faixa" data-g=".25"><div className="dentro">
      <h2>A melhor escola de vendas pode não ter sala</h2><p className="sub">Silvio Santos começou aos 14 anos, vendendo na rua. A sua Feira de 7 Dias começa hoje: marque o que você já fez.</p>
      <ol className="feira">{DIAS.map((d, i) => <li key={d}><button type="button" aria-pressed={ok.includes(i)} onClick={() => troca(i)}><b>{i + 1}</b><span>{d}</span></button></li>)}</ol>
      <p className="feira__conta" aria-live="polite">{ok.length === 7 ? 'Feira completa. Agora você já vende diferente.' : `${ok.length} de 7 dias feitos`}</p>
    </div></section>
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
