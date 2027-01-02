import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { ChartStyles, niceTicks, useElementWidth, usePrefersReducedMotion, useTween } from './components/ui/indicator-chart-utils/chart-engine'
import { CURIOSIDADES } from './dados'
import aeroporto from './fotos/aeroporto.webp?inline'
import sapato from './fotos/sapato.webp?inline'
import sapatinho from './fotos/sapato-p.webp?inline'

/** O segundo painel: um gráfico gigante com a escala que anda, no jeito do Indicator Chart. */
export function Gasto() {
  const [n, set] = useState(0), c = CURIOSIDADES[n], reduce = usePrefersReducedMotion()
  const [ref, larg] = useElementWidth<HTMLDivElement>()
  const [com, teto, extra] = useTween([c.com ?? 100, Math.max(c.com ?? 0, 110) * 1.14, (c.com ?? 100) - 100], { duration: 900, enabled: !reduce })
  const cel = larg < 620, w = Math.max(larg, 280), h = cel ? 340 : 520, base = h - 46, topo = 16, dir = w - (cel ? 50 : 84)
  const y = (v: number) => base - (v / teto) * (base - topo), lb = Math.min((dir - 20) * 0.34, 300), xa = dir * 0.27 - lb / 2, xb = dir * 0.73 - lb / 2, F = cel ? 12 : 15
  return (
    <section id="gasto" className="faixa gasto" data-g="0">
      <img className="gasto__fundo" src={aeroporto} alt="" loading="lazy" />
      <div className="gasto__cx">
        <h2>O que faz você gastar mais?</h2>
        <div className="gasto__grade">
          <div className="gasto__lista" role="group" aria-label="O que faz gastar mais">{CURIOSIDADES.map((x, i) => <button key={x.titulo} type="button" aria-pressed={i === n} onPointerEnter={e => { if (e.pointerType === 'mouse') set(i) }} onClick={() => set(i)}><b>{x.titulo}</b><span>{x.valor}</span></button>)}</div>
          <div className="gasto__tela ic-root" data-ic-theme="dark"><ChartStyles />
            <div className="gasto__num" aria-live="polite"><p>{c.com ? `+${Math.round(extra)}%` : 'Mais desejo'}</p><span>{c.detalhe}</span></div>
            <div ref={ref} className="gasto__graf">{larg > 0 && (c.com
              ? <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`${c.base}: 100. ${c.depois}: ${c.com}.`}>
                <defs><linearGradient id="gb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d4ff6a" /><stop offset="1" stopColor="#5bc401" stopOpacity=".25" /></linearGradient><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity=".08" /></linearGradient></defs>
                {niceTicks(0, teto, 5).filter(t => Math.abs(y(t) - y(com)) > 22).map(t => <g key={t}><line x1="0" x2={dir} y1={y(t)} y2={y(t)} stroke="#fff" strokeOpacity=".13" strokeDasharray="2 5" /><text x={dir + 12} y={y(t) + 5} fontSize={F} fill="#a3ab9d" className="ic-mono">{Math.round(t)}</text></g>)}
                <rect x={xa} width={lb} y={y(100)} height={base - y(100)} rx="6" fill="url(#ga)" />
                <rect x={xb} width={lb} y={y(com)} height={base - y(com)} rx="6" fill="url(#gb)" />
                <line x1="0" x2={dir} y1={y(com)} y2={y(com)} stroke="#c8ff5c" strokeDasharray="5 5" />
                <rect x={dir + 4} y={y(com) - 14} width={cel ? 44 : 66} height="28" rx="6" fill="#c8ff5c" /><text x={dir + 4 + (cel ? 22 : 33)} y={y(com) + 5.5} textAnchor="middle" fontSize={F + 1} fontWeight="700" fill="#142100" className="ic-mono">{Math.round(com)}</text>
                {[[c.base, xa], [c.depois, xb]].map(([t, x]) => <text key={t} x={+x + lb / 2} y={h - 14} textAnchor="middle" fontSize={F + 2} fill="#f6f6f6">{t}</text>)}
              </svg>
              : <div className="gasto__sem" style={{ height: h }}><div><span>{c.base}</span></div><div><span>{c.depois}</span></div></div>)}</div>
            {c.com && <p className="nota">Índice: quem não passou pela experiência vale 100.</p>}
          </div>
        </div>
        <div className="gasto__dois" key={n}><p><b>Se você vende</b>{c.vende}</p><p><b>Se você compra</b>{c.compra}</p></div>
      </div>
    </section>
  )
}

/** O terceiro painel: a etiqueta vai de US$ 20 a US$ 640 e a luz da loja muda junto. Cada passo é o preço de um par. */
export function Sapato() {
  const [n, set] = useState(1), fora = useRef<HTMLElement>(null), raf = useRef(0), tocou = useRef(false)
  const vai = (alvo: number, de = n) => {
    cancelAnimationFrame(raf.current)
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return set(alvo)
    const t0 = performance.now(), f = (t: number) => { const p = Math.min(1, Math.max(0, t - t0) / 1900), e = p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2; set(Math.round(de + (alvo - de) * e)); if (p < 1) raf.current = requestAnimationFrame(f) }
    raf.current = requestAnimationFrame(f)
  }
  useEffect(() => {
    // na primeira vez que aparece inteira, a etiqueta sobe sozinha
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); if (!tocou.current) vai(32, 1) } }, { threshold: 0.55 })
    io.observe(fora.current!)
    return () => { io.disconnect(); cancelAnimationFrame(raf.current) }
  }, [])
  const mexe = (v: number) => { tocou.current = true; cancelAnimationFrame(raf.current); set(v) }
  return (
    <section id="sapato" className="sap" data-g="0" ref={fora} style={{ '--l': (n - 1) / 31 } as CSSProperties}>
      <div className="sap__luz" aria-hidden="true" />
      <h2>O mesmo sapato numa loja de luxo <em>de mentira</em></h2>
      <div className="sap__palco"><img src={sapato} alt="Sapato de salto vinho" /><div className="sap__chao" aria-hidden="true" /></div>
      <div className="sap__painel">
        <div className="sap__preco"><p aria-live="off">US$ {n * 20}</p><span>{n === 1 ? 'na loja comum' : n === 32 ? 'na “Palessi”, a mesma coisa' : 'arraste a etiqueta'}</span></div>
        <div className="sap__meio">
          <div className="sap__pares" aria-hidden="true">{Array.from({ length: 32 }, (_, i) => <img key={i} src={sapatinho} alt="" className={i < n ? 'on' : ''} />)}</div>
          <label className="sap__barra"><span className="so-leitor">Preço na etiqueta</span><input type="range" min={1} max={32} value={n} aria-valuetext={`${n * 20} dólares`} onPointerDown={() => { tocou.current = true; cancelAnimationFrame(raf.current) }} onChange={e => mexe(+e.target.value)} /></label>
          <p>{n === 1 ? 'O preço de 1 par.' : `O preço de ${n} pares iguais a esse.`}</p>
        </div>
        <dl><div><dt>A loja</dt><dd>“Palessi”</dd></div><div><dt>Quem fez</dt><dd>Payless, a popular</dd></div><div><dt>Depois</dt><dd>contou e devolveu</dd></div></dl>
      </div>
      <p className="nota">Ação de 2018, nos Estados Unidos. As etiquetas chegavam a US$ 640 e teve gente que pagou centenas. Foto ilustrativa.</p>
    </section>
  )
}
