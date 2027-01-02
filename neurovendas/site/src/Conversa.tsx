import { useMemo, useState } from 'react'
import { ChartStyles, monotonePath, RangeSelector, useElementWidth, useHoverIndexKeys, usePrefersReducedMotion, useTween } from './components/ui/indicator-chart-utils/chart-engine'

/** Uma conversa de venda no formato do Indicator Chart: três painéis num eixo só (a vontade, o medo e o saldo).
 *  Os valores são ilustração nossa, não medição, e a tela diz isso. */

type Cena = { label: string; bars: null; fim: string; quer: number[]; medo: number[]; falas: [number, string, string][] }
const comum: [number, string, string][] = [[0, 'Cliente', 'Só estou olhando.'], [2, 'Vendedor', 'Fica à vontade. O que te trouxe aqui?'], [4, 'Cliente', 'Gostei desse.'], [6, 'Cliente', 'Mas vou pensar.']]
// um valor por minuto, de 0 a 12
const CENAS: Cena[] = [
  { label: 'Silêncio', bars: null, fim: 'Sim', quer: [18, 26, 40, 55, 68, 70, 66, 67, 70, 75, 80, 84, 88], medo: [30, 28, 25, 28, 38, 55, 76, 70, 56, 44, 34, 26, 20], falas: [...comum, [7, 'Vendedor', '(três segundos de silêncio)'], [8, 'Cliente', 'É que não sei se vou conseguir usar.'], [9, 'Vendedor', 'Entendi. O que faria você ter certeza?'], [11, 'Cliente', 'Se eu puder testar, eu levo.']] },
  { label: 'Desconto', bars: null, fim: 'Depois eu vejo', quer: [18, 26, 40, 55, 68, 70, 66, 64, 58, 52, 46, 42, 38], medo: [30, 28, 25, 28, 38, 55, 76, 72, 78, 82, 80, 76, 74], falas: [...comum, [7, 'Vendedor', 'Se fechar hoje, faço 10%.'], [8, 'Cliente', 'Hum. Por que baixou tão rápido?'], [9, 'Vendedor', 'Consigo 15%.'], [11, 'Cliente', 'Depois eu vejo.']] },
  { label: 'Falar mais', bars: null, fim: 'Não', quer: [18, 26, 40, 55, 68, 70, 66, 58, 50, 41, 33, 26, 20], medo: [30, 28, 25, 28, 38, 55, 76, 74, 70, 68, 66, 66, 68], falas: [...comum, [7, 'Vendedor', 'Deixa eu explicar tudo de novo.'], [9, 'Vendedor', 'E tem mais doze funções.'], [11, 'Cliente', 'Obrigado. Não é para mim.']] },
]
const N = 13
const VERDE = 'var(--ic-up)', RUIM = 'var(--ic-down)', ROXO = 'var(--ic-rsi)'

export function Conversa() {
  const reduce = usePrefersReducedMotion()
  const [ref, largura] = useElementWidth<HTMLDivElement>()
  const [nome, setNome] = useState('Silêncio')
  const [h, setH] = useState<number | null>(null)
  const c = CENAS.find(x => x.label === nome)!
  const alvo = useMemo(() => [...c.quer, ...c.medo], [c])
  const v = useTween(alvo, { duration: 700, enabled: !reduce })
  const quer = v.slice(0, N), medo = v.slice(N)
  const i = h ?? N - 1
  const teclas = useHoverIndexKeys({ count: N, index: h, setIndex: setH })
  const w = Math.max(largura, 260), x0 = 12, x1 = w - 46, passo = (x1 - x0) / (N - 1)
  const X = (k: number) => x0 + k * passo
  const Y = (t: number, b: number) => (n: number) => b - (n / 100) * (b - t)
  // na tela grande o gráfico cresce junto com a largura
  const e = w > 900 ? 1.32 : 1, F = w > 900 ? 15 : 12
  const yq = Y(20 * e, 226 * e), ym = Y(262 * e, 352 * e), zero = 418 * e, ys = (n: number) => zero - n * 0.7 * e
  const linha = (a: number[], y: (n: number) => number) => monotonePath(a.map((n, k) => ({ x: X(k), y: y(n) })))
  const lq = linha(quer, yq)
  const cor = c.fim === 'Sim' ? VERDE : RUIM
  const fala = [...c.falas].reverse().find(f => f[0] <= i)!
  const move = (e: React.PointerEvent<SVGSVGElement>) => { const r = e.currentTarget.getBoundingClientRect(); setH(Math.max(0, Math.min(N - 1, Math.round((((e.clientX - r.left) / r.width) * w - x0) / passo)))) }
  return (
    <div ref={ref} className="ic-root conversa" data-ic-theme="dark">
      <ChartStyles />
      <div className="ic-head">
        <div>
          <div className="ic-title"><span className="ic-name">{h == null ? 'Como terminou' : `Minuto ${i}`}</span></div>
          <div className="ic-quote"><span className="ic-price">{h == null ? c.fim : fala[1]}</span></div>
          <div className="ic-stats ic-mono ic-num"><span className="ic-stat">Vontade <span className="ic-stat__value">{c.quer[i]}</span></span><span className="ic-stat">Medo <span className="ic-stat__value">{c.medo[i]}</span></span></div>
        </div>
        <RangeSelector ranges={CENAS} value={nome} onChange={setNome} reduce={reduce} label="O que o vendedor fez" />
      </div>
      <p className="conversa__fala" aria-live="polite"><b>{fala[1]}</b> {fala[2]}</p>
      <div className="ic-chart" style={{ height: 484 * e }}>{largura > 0 && (
        <svg width={w} height={484 * e} viewBox={`0 0 ${w} ${484 * e}`} className="ic-svg" role="application" tabIndex={0} onKeyDown={teclas} onBlur={() => setH(null)} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setH(null)}
          aria-label={`Conversa de doze minutos. O vendedor escolheu: ${nome}. Terminou em: ${c.fim}. Use as setas para andar pelos minutos.`}>
          <defs><linearGradient id="cv" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={cor} stopOpacity=".3" /><stop offset="100%" stopColor={cor} stopOpacity="0" /></linearGradient></defs>
          <g key={nome}>
            {[25, 50, 75].map(n => <g key={n}><line x1={x0} x2={x1} y1={yq(n)} y2={yq(n)} stroke="currentColor" strokeOpacity=".14" strokeDasharray="2 4" /><text x={x1 + 12} y={yq(n) + 4} fontSize={F} fill="currentColor" className="ic-mono">{n}</text></g>)}
            <path d={`${lq}L${x1},${226 * e}L${x0},${226 * e}Z`} fill="url(#cv)" />
            <path d={lq} fill="none" stroke={cor} strokeWidth="2.5" strokeLinecap="round" />
            <rect x={x0} width={x1 - x0} y={ym(70)} height={ym(30) - ym(70)} fill="currentColor" opacity=".06" />
            {[30, 70].map(n => <g key={n}><line x1={x0} x2={x1} y1={ym(n)} y2={ym(n)} stroke={n > 50 ? RUIM : VERDE} strokeOpacity=".5" strokeDasharray="3 3" /><text x={x1 + 12} y={ym(n) + 4} fontSize={F} fill="currentColor" className="ic-mono">{n}</text></g>)}
            <path d={linha(medo, ym)} fill="none" stroke={ROXO} strokeWidth="2" strokeLinecap="round" />
            <line x1={x0} x2={x1} y1={zero} y2={zero} stroke="currentColor" strokeOpacity=".25" />
            {quer.map((q, k) => { const s = q - medo[k], y = ys(s); return <rect key={k} x={X(k) - Math.min(22, passo * 0.31)} width={Math.min(44, passo * 0.62)} y={Math.min(y, zero)} height={Math.max(1, Math.abs(y - zero))} rx="2" fill={s >= 0 ? VERDE : RUIM} opacity={h != null && h !== k ? 0.25 : 0.75} /> })}
          </g>
          {([['Vontade de comprar', 12], ['Medo de errar', 254], ['Saldo', 380]] as const).map(([t, y]) => <text key={t} x={x0 + 2} y={y * e} fontSize={F + 1} fontWeight="600" fill="currentColor">{t}</text>)}
          <g><line x1={X(6)} x2={X(6)} y1={20 * e} y2={452 * e} stroke="currentColor" strokeOpacity=".5" /><text x={X(6) + 7} y={216 * e} fontSize={F + 1} fill="var(--ic-strong)">“Vou pensar”</text></g>
          {[0, 3, 6, 9, 12].map(k => <text key={k} x={X(k)} y={476 * e} textAnchor={k === 0 ? 'start' : 'middle'} fontSize={F} fill="currentColor" className="ic-mono">{k} min</text>)}
          {h != null && <g><line x1={X(h)} x2={X(h)} y1={20 * e} y2={452 * e} stroke="currentColor" strokeOpacity=".6" strokeDasharray="3 3" /><circle cx={X(h)} cy={yq(quer[h])} r="5" fill="var(--ic-surface)" stroke={cor} strokeWidth="2.5" /><circle cx={X(h)} cy={ym(medo[h])} r="4" fill="var(--ic-surface)" stroke={ROXO} strokeWidth="2" /></g>}
        </svg>)}</div>
    </div>
  )
}
