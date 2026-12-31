import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { CURIOSIDADES, PERFIS } from './dados'

/** O painel em bento (o formato do Web3 Bento) com os experimentos de neurovendas no lugar da carteira. */

const LIMA = 'oklch(0.89 0.2 128)', LILAS = 'oklch(0.74 0.12 300)'
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)'
const calmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches

/** Vira true quando o painel entra na tela: é quando os números contam e as barras crescem. */
function useVisto() {
  const ref = useRef<HTMLDivElement>(null)
  const [v, set] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { set(true); io.disconnect() } }, { rootMargin: '-12%' })
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [])
  return [ref, v] as const
}
function useConta(alvo: number, liga: boolean) {
  const [v, set] = useState(alvo)
  useEffect(() => {
    if (!liga || calmo()) return
    let raf = 0
    const t0 = performance.now()
    const f = (n: number) => { const p = Math.min(1, Math.max(0, n - t0) / 1400); set(alvo * (1 - (1 - p) ** 4)); if (p < 1) raf = requestAnimationFrame(f) }
    raf = requestAnimationFrame(f)
    return () => cancelAnimationFrame(raf)
  }, [alvo, liga])
  return v
}
function Tile({ t, c, a, children }: { t?: ReactNode; c: string; a?: ReactNode; children: ReactNode }) {
  return <section className={'w3b-tile ' + c}>{t && <header className="w3b-head"><h3>{t}</h3>{a}</header>}{children}</section>
}
function Pills({ v, ops, on, label }: { v: number; ops: string[]; on: (i: number) => void; label: string }) {
  return <div role="group" aria-label={label} className="w3b-pills">{ops.map((o, i) => <button key={o} type="button" aria-pressed={i === v} aria-checked={i === v} onClick={() => on(i)}>{o}</button>)}</div>
}

function Violinista({ on }: { on: boolean }) {
  const n = useConta(1070, on)
  return (
    <Tile c="w3b-hero">
      <div className="w3b-hero__top">
        <div className="w3b-hero__hi"><p className="w3b-hero__gm">Um gênio no <span style={{ color: LIMA }}>metrô</span></p><p className="w3b-hero__sub">Violino de milhões. Ingresso, uns US$ 100. Ali, de graça.</p></div>
        <div className="w3b-hero__worth"><p className="w3b-label">Passaram direto</p><p className="w3b-hero__value">{Math.round(n).toLocaleString('pt-BR')}</p><p className="w3b-hero__change"><span style={{ color: LIMA }}>7 pararam para ouvir</span></p></div>
      </div>
      <div className="nv-gente" aria-hidden="true">{Array.from({ length: 154 }, (_, i) => <i key={i} style={{ background: i === 59 ? LIMA : LILAS, opacity: !on ? 0 : i === 59 ? 1 : 0.22 + ((i * 37) % 11) / 38, transitionDelay: `${i * 5}ms` }} />)}</div>
      <div className="w3b-axis"><span>Cada quadrado, 7 pessoas</span><span>Joshua Bell, Washington, 2007</span></div>
    </Tile>
  )
}

function Perfis({ on }: { on: boolean }) {
  const [ordem, set] = useState([0, 1, 2, 3])
  const [brilho, setBrilho] = useState(30)
  const f = PERFIS[ordem[3]]
  return (
    <Tile c="w3b-cards" t={<span>Quem vende <sup>4</sup></span>}>
      <div className="w3b-cards__well" onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect(); setBrilho(((e.clientX - r.left) / r.width) * 100) }}>
        <div className="w3b-cards__stack">
          {ordem.map((id, pos) => {
            const p = PERFIS[id], atras = 3 - pos
            return (
              <button key={id} type="button" className="w3b-card" aria-pressed={!atras} onClick={() => atras && set(o => [...o.filter(x => x !== id), id])}
                style={{ top: pos * 40, zIndex: pos + 1, color: p.tinta, opacity: on ? 1 : 0, cursor: atras ? 'pointer' : 'default', transform: `translateX(-50%) scale(${1 - atras * 0.045}) translateY(${on ? 0 : 20}px)`, transition: `top 650ms cubic-bezier(.34,1.35,.64,1), transform 650ms cubic-bezier(.34,1.35,.64,1), opacity 500ms ease ${pos * 90}ms` }}>
                <span className="w3b-card__ratio"><span className="w3b-card__fill">
                  <span aria-hidden="true" className="w3b-face" style={{ backgroundImage: `linear-gradient(180deg, oklch(1 0 0 / .3) 0%, transparent 34%), radial-gradient(110% 90% at 100% 0%, ${p.cor2} 0%, transparent 60%), linear-gradient(135deg, ${p.cor} 0%, ${p.cor2} 100%)` }}><span className="w3b-holo" style={{ backgroundPosition: `${brilho + atras * 18}% 0` }} /></span>
                  <span className="w3b-face__top"><span className="w3b-face__name"><span>O {p.nome}</span></span><span className="w3b-face__last4">{id + 1}/4</span></span>
                </span></span>
              </button>
            )
          })}
          <div aria-hidden="true" className="w3b-cards__spacer" style={{ marginTop: 120 }}><div /></div>
        </div>
        <div className="w3b-cards__panel nv-perfil" aria-live="polite"><p>{f.forca}</p><p>Custa caro: {f.custo.toLowerCase()}</p></div>
      </div>
    </Tile>
  )
}

function Fala({ on }: { on: boolean }) {
  const [i, set] = useState(0)
  const v = [57, 60, 62][i], t = on ? v / 100 : 0, len = Math.PI * 62
  return (
    <Tile c="w3b-gas" t="Quanto o vendedor falou">
      <div className="w3b-gas__body">
        <svg width="150" height="86" viewBox="0 0 150 86" aria-hidden="true">
          <path d="M13 78A62 62 0 0 1 137 78" fill="none" strokeWidth="10" strokeLinecap="round" stroke="var(--w3b-muted)" />
          <path d="M13 78A62 62 0 0 1 137 78" fill="none" strokeWidth="10" strokeLinecap="round" strokeDasharray={len} style={{ stroke: i === 2 ? LILAS : LIMA, strokeDashoffset: len * (1 - t), transition: `stroke-dashoffset 900ms ${EASE}` }} />
          <g style={{ transform: `rotate(${-90 + t * 180}deg)`, transformOrigin: '75px 78px', transition: `transform 900ms ${EASE}` }}><line x1="75" y1="78" x2="75" y2="30" strokeWidth="2.5" strokeLinecap="round" stroke="var(--w3b-fg)" /></g>
          <circle cx="75" cy="78" r="5" fill="var(--w3b-fg)" />
        </svg>
        <p className="w3b-gas__value">{v}% <span>do tempo</span></p>
        <p className="w3b-small">Gong, 326 mil ligações</p>
      </div>
      <div className="w3b-gas__speed"><Pills label="Resultado da ligação" v={i} on={set} ops={['Ganhou', 'Média', 'Perdeu']} /></div>
    </Tile>
  )
}

function Musica({ on }: { on: boolean }) {
  const [i, set] = useState(0)
  const [fr, al] = [[40, 12], [8, 22]][i]
  const Barra = ({ v, nome, cor, topo, lado }: { v: number; nome: string; cor: string; topo: string; lado: string }) => (
    <div className="nv-barra" style={{ height: on ? `${v * 2}%` : '2%', '--cor': cor, '--topo': topo, '--lado': lado } as CSSProperties}><b>{v}</b><span>{nome}</span></div>
  )
  return (
    <Tile c="w3b-chart" t="Trocaram a música. Mudou o vinho." a={<Pills label="Música tocando" v={i} on={set} ops={['Francesa', 'Alemã']} />}>
      <div className="nv-palco" role="img" aria-label={`Com música ${i ? 'alemã' : 'francesa'}: ${fr} garrafas de vinho francês e ${al} de vinho alemão`}>
        {Barra({ v: fr, nome: 'vinho francês', cor: LIMA, topo: 'oklch(0.96 0.12 125)', lado: 'oklch(0.55 0.15 135)' })}
        {Barra({ v: al, nome: 'vinho alemão', cor: LILAS, topo: 'oklch(0.88 0.07 300)', lado: 'oklch(0.48 0.11 295)' })}
      </div>
      <p className="w3b-small">Garrafas em duas semanas, num supermercado britânico. A maioria não percebeu a influência. North, 1999.</p>
    </Tile>
  )
}

function SemDecisao({ on }: { on: boolean }) {
  return (
    <Tile c="w3b-alloc" t="Negócios que ficam sem resposta">
      <p className="w3b-figure">40% a 60%</p>
      <div className="w3b-alloc__bar" aria-hidden="true"><span style={{ flexBasis: on ? '56%' : '50%', background: LIMA, transition: `flex-basis 1s ${EASE} .2s` }} /><span style={{ flexBasis: on ? '44%' : '50%', background: 'oklch(0.42 0.02 280)', transition: `flex-basis 1s ${EASE} .2s` }} /></div>
      <ul className="w3b-alloc__list nv-uma"><li><span className="w3b-alloc__name"><i style={{ background: LIMA }} />Medo de errar</span><span className="w3b-alloc__pct">56%</span></li><li><span className="w3b-alloc__name"><i style={{ background: 'oklch(0.42 0.02 280)' }} />Prefere ficar como está</span><span className="w3b-alloc__pct">44%</span></li></ul>
      <p className="w3b-small nv-fonte">The JOLT Effect. Estimativa, vendas entre empresas</p>
    </Tile>
  )
}

function Silencio() {
  const [fase, set] = useState<'antes' | 'calado' | 'fim' | 'desconto'>('antes')
  const [resta, setResta] = useState(3)
  useEffect(() => {
    if (fase !== 'calado') return
    const t0 = performance.now()
    const id = window.setInterval(() => { const r = 3 - (performance.now() - t0) / 1000; setResta(Math.max(0, r)); if (r <= 0) set('fim') }, 50)
    return () => clearInterval(id)
  }, [fase])
  const de = fase === 'antes' || fase === 'desconto' ? 3 : resta
  return (
    <section className="w3b-stake" style={{ background: LIMA }}>
      <header className="w3b-stake__head"><h3>Você aguenta?</h3><span className="w3b-stake__badge"><i />Sua vez</span></header>
      <p className="w3b-stake__apy">{de.toFixed(1).replace('.', ',')}<span>s</span></p>
      <p className="w3b-stake__on">de silêncio antes de responder</p>
      <div className="w3b-stake__track" style={{ marginTop: 18 }}><div style={{ width: `${((3 - de) / 3) * 100}%`, transition: 'none' }} /></div>
      <div className="nv-fala" aria-live="polite">
        <p>“Gostei. Mas vou pensar.”</p>
        {fase === 'calado' && <p className="w3b-dim">Não fale nada…</p>}
        {fase === 'fim' && <><p>“É que não sei se vou conseguir usar.”</p><p className="w3b-dim">Agora apareceu a dúvida de verdade.</p></>}
        {fase === 'desconto' && <><p>“Hum. Vou pensar.”</p><p className="w3b-dim">O medo dele não era o preço.</p></>}
      </div>
      <div className="w3b-stake__foot">
        {fase === 'antes' || fase === 'calado'
          ? <><button type="button" className="w3b-stake__claim" style={{ color: LIMA }} disabled={fase === 'calado'} onClick={() => { setResta(3); set('calado') }}>Ficar em silêncio</button><button type="button" className="nv-outro" disabled={fase === 'calado'} onClick={() => set('desconto')}>Dar um desconto</button></>
          : <button type="button" className="w3b-stake__claim" style={{ color: LIMA }} onClick={() => { setResta(3); set('antes') }}>Tentar de novo</button>}
      </div>
    </section>
  )
}

function Cerveja() {
  const [i, set] = useState(0)
  const pos = (v: number) => ((v - 1) / 2.2) * 100, v = [1.5, 2.65][i]
  return (
    <Tile c="w3b-lp" t="A mesma cerveja" a={<Pills label="Onde comprar" v={i} on={set} ops={['Mercado', 'Hotel']} />}>
      <p className="w3b-figure">US$ {v.toFixed(2).replace('.', ',')}</p>
      <p className="w3b-small">quanto pagariam na praia</p>
      <div className="w3b-lp__range" aria-hidden="true"><div className="w3b-lp__line" /><div className="w3b-lp__band" style={{ left: `${pos(1.5)}%`, width: `${pos(2.65) - pos(1.5)}%`, background: `repeating-linear-gradient(135deg, color-mix(in oklch, ${LIMA} 26%, transparent) 0 6px, color-mix(in oklch, ${LIMA} 12%, transparent) 6px 12px)`, boxShadow: `inset 0 0 0 1px color-mix(in oklch, ${LIMA} 55%, transparent)` }} /><div className="w3b-lp__price" style={{ left: `${pos(v)}%`, transition: `left 900ms ${EASE}` }} /></div>
      <p className="w3b-lp__fees">Thaler, 1985, cenário hipotético</p>
    </Tile>
  )
}

function Sapato({ on }: { on: boolean }) {
  return (
    <Tile c="w3b-blocks" t="O mesmo sapato, numa loja de luxo de mentira" a={<span className="w3b-tag">2018</span>}>
      <div className="w3b-blocks__top"><div><p className="w3b-figure">US$ 20 → US$ 640</p><p className="w3b-small">na etiqueta. Teve gente pagando centenas</p></div><p className="w3b-small">até 32x</p></div>
      <div className="w3b-blocks__bars" aria-hidden="true">{Array.from({ length: 32 }, (_, i) => <span key={i} style={{ height: on ? `${((i + 1) / 32) * 100}%` : '3%', background: i ? LILAS : LIMA, opacity: i ? 0.25 + i / 45 : 1, transition: `height 900ms ${EASE} ${i * 18}ms` }} />)}</div>
      <dl className="w3b-blocks__stats"><div><dt>A loja</dt><dd>“Palessi”</dd></div><div><dt>Quem fez</dt><dd>Payless</dd></div><div><dt>Depois</dt><dd>devolveu</dd></div></dl>
    </Tile>
  )
}

function Curiosidades() {
  const [ab, set] = useState(0)
  return (
    <Tile c="w3b-activity" t="O que faz você gastar mais" a={<span className="w3b-tag">toque para virar</span>}>
      <ul className="w3b-activity__list">{CURIOSIDADES.map((c, i) => (
        <li key={c.titulo} className="nv-cur"><button type="button" aria-expanded={ab === i} onClick={() => set(ab === i ? -1 : i)}>
          <span className="w3b-activity__icon"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={c.icone} /></svg></span>
          <span className="nv-cur__t"><b>{c.titulo}</b><small>{c.detalhe}</small></span><span className="nv-cur__v">{c.valor}</span></button>
          {ab === i && <p className="nv-cur__d"><span><b style={{ color: LIMA }}>Se você vende</b>{c.vende}</span><span><b style={{ color: LILAS }}>Se você compra</b>{c.compra}</span></p>}
        </li>))}</ul>
    </Tile>
  )
}

export function PainelDoSim() {
  const [ref, on] = useVisto()
  return (
    <div className="w3b" ref={ref}><div className="w3b-grid">
      <Violinista on={on} /><Perfis on={on} /><Fala on={on} /><Musica on={on} /><SemDecisao on={on} /><Silencio /><Cerveja /><Sapato on={on} /><Curiosidades />
    </div></div>
  )
}
