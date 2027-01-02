"use client"

import { createContext, Fragment, useContext, useEffect, useState, type ReactNode } from "react"
import DraggableWidgetGrid, { type WidgetItem } from "./ui/draggable-widget-grid"

/**
 * Demo: um painel de observabilidade de agentes de IA, com oito widgets.
 *
 * Os dados são simulados e mudam a cada poucos segundos (param com "reduzir movimento" ligado no sistema). Os
 * números que mudam não são anunciados aos leitores de tela; todo gráfico tem um texto alternativo e todo status tem
 * um nome. A demo tem as próprias cores e a própria fonte, então fica igual em qualquer projeto.
 */

type Kind = "runs" | "health" | "cost" | "failures" | "traces" | "evals" | "tools" | "models"

interface Widget extends WidgetItem {
  kind: Kind
}

const WIDGETS: Widget[] = [
  { id: "runs", kind: "runs", size: "wide", label: "Execuções hoje" },
  { id: "health", kind: "health", size: "sm", label: "Status do sistema" },
  { id: "cost", kind: "cost", size: "sm", label: "Custo total" },
  { id: "failures", kind: "failures", size: "sm", label: "Erros" },
  { id: "traces", kind: "traces", size: "wide", label: "Traces recentes" },
  { id: "evals", kind: "evals", size: "sm", label: "Nota das evals" },
  { id: "tools", kind: "tools", size: "wide", label: "Chamadas de ferramentas" },
  { id: "models", kind: "models", size: "wide", label: "Tokens por modelo" },
]

/* ------------------------------------------------------------------ *
 * Dados ao vivo
 * ------------------------------------------------------------------ */

const LiveContext = createContext(true)

/** Um contador que anda enquanto os dados ao vivo estão ligados e a página está visível. */
function useTick(ms = 2000) {
  const live = useContext(LiveContext)
  const [tick, setTick] = useState(0)
  useEffect(() => {
    if (!live) return
    const id = window.setInterval(() => {
      if (!document.hidden) setTick((t) => t + 1)
    }, ms)
    return () => window.clearInterval(id)
  }, [live, ms])
  return tick
}

/** Ruído determinístico, para o servidor e o navegador desenharem o mesmo primeiro quadro. */
function noise(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

const fmt = (v: number) => v.toLocaleString("pt-BR")

/** Com vírgula decimal, como no Brasil. */
const dec = (v: number, digits: number) => v.toFixed(digits).replace(".", ",")

const median = (values: number[]) => {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

const duration = (v: number) => (v >= 1000 ? `${dec(v / 1000, 2)}s` : `${Math.round(v)}ms`)

/* ------------------------------------------------------------------ *
 * Cores: neutras, azul para volume e as de status para status.
 * ------------------------------------------------------------------ */

type Tone = "ok" | "warn" | "err" | "idle"

const ACCENT = "#60a5fa"

/** O mapa de calor, do vazio ao intervalo mais movimentado. */
const HEAT = [
  "rgba(250, 250, 250, .06)",
  "rgba(59, 130, 246, .2)",
  "rgba(59, 130, 246, .35)",
  "rgba(59, 130, 246, .55)",
  "rgba(96, 165, 250, .85)",
]

/* ------------------------------------------------------------------ *
 * Peças
 * ------------------------------------------------------------------ */

function Shell({ title, meta, children }: { title: string; meta?: ReactNode; children: ReactNode }) {
  return (
    <section className="wd-shell">
      <header className="wd-head">
        <h3 className="wd-title">{title}</h3>
        {meta && <span className="wd-meta">{meta}</span>}
      </header>
      <div className="wd-body">{children}</div>
    </section>
  )
}

function Big({
  children,
  unit,
  unitWide = false,
}: {
  children: ReactNode
  unit?: string
  /** A unidade só aparece nos widgets largos o bastante para ela caber na mesma linha. */
  unitWide?: boolean
}) {
  return (
    <p className="wd-big">
      {children}
      {unit && (
        <span className="wd-unit" data-wide={unitWide || undefined}>
          {" "}
          {unit}
        </span>
      )}
    </p>
  )
}

/** Uma variação contra o período anterior, dita em palavras além da seta. */
function Delta({
  value,
  against,
  suffix,
  good = "up",
}: {
  value: number
  against: string
  /** Vai depois do número, por exemplo "vs ontem". */
  suffix?: string
  good?: "up" | "down"
}) {
  const up = value >= 0
  const tone: Tone = up === (good === "up") ? "ok" : "err"
  return (
    <span className="wd-delta" data-tone={tone}>
      <span aria-hidden="true">{up ? "↑" : "↓"} </span>
      {Math.abs(value)}%
      {suffix && (
        <span aria-hidden="true" className="wd-muted">
          {" "}
          {suffix}
        </span>
      )}
      <span className="wd-sr"> {against}</span>
    </span>
  )
}

function Dot({ tone, pulse = false }: { tone: Tone; pulse?: boolean }) {
  return (
    <span aria-hidden="true" className="wd-dot" data-tone={tone}>
      {pulse && <span className="wd-dot__ping" />}
      <span className="wd-dot__core" />
    </span>
  )
}

/** O nome à esquerda e o valor à direita, numa linha discreta. */
function Row({ children, value }: { children: ReactNode; value: ReactNode }) {
  return (
    <div className="wd-row">
      <dt>{children}</dt>
      <dd>{value}</dd>
    </div>
  )
}

/* ------------------------------------------------------------------ *
 * Execuções: os últimos cinco dias, uma célula a cada 45 minutos
 * ------------------------------------------------------------------ */

const DAYS = ["Sáb", "Dom", "Seg", "Ter", "Hoje"]
const SLOTS = 32
const SLOT_MINUTES = 45
/** 21h de hoje, em células. Tudo depois disso ainda não aconteceu. */
const NOW = 28
const HOURS = ["0h", "6h", "12h", "18h"]

function runsAt(day: number, slot: number) {
  const hour = (slot * SLOT_MINUTES) / 60
  const weekend = DAYS[day] === "Sáb" || DAYS[day] === "Dom"
  // nunca para de vez: sobe de manhã, tem um pico longo à tarde e é mais calmo no fim de semana
  const shape = 3.5 + Math.exp(-((hour - 15) ** 2) / 30) * 18 + Math.exp(-((hour - 10) ** 2) / 10) * 11
  return Math.max(0, Math.round(shape * 3.3 * (weekend ? 0.5 : 1) * (0.5 + noise(day * 97 + slot))))
}

const slotClock = (slot: number) => {
  const minutes = slot * SLOT_MINUTES
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`
}

function Runs() {
  const t = useTick(2500)
  const today = DAYS.length - 1
  const grid = DAYS.map((_, d) =>
    Array.from({ length: SLOTS }, (_, s) =>
      d === today && s > NOW ? null : runsAt(d, s) + (d === today && s === NOW ? t % 12 : 0),
    ),
  )
  const peak = Math.max(...grid.flat().map((v) => v ?? 0))
  const total = grid[today].reduce<number>((a, v) => a + (v ?? 0), 0)

  return (
    <Shell title="Execuções hoje" meta={<Delta value={12} against="em relação a ontem" suffix="vs ontem" />}>
      <Big>{fmt(total)}</Big>
      <div className="wd-foot">
        <div
          role="img"
          aria-label={`Execuções a cada 45 minutos nos últimos 5 dias. ${fmt(total)} execuções até agora hoje, mais à tarde, menos no fim de semana.`}
          className="wd-heat"
        >
          {grid.map((row, d) => (
            <Fragment key={DAYS[d]}>
              <span aria-hidden="true" className="wd-heat__day" data-today={d === today || undefined}>
                {DAYS[d]}
              </span>
              <span className="wd-heat__row">
                {row.map((v, s) => {
                  const level = v === null || v === 0 ? 0 : Math.max(1, Math.ceil((v / peak) * 4))
                  return (
                    <span
                      key={s}
                      title={v === null ? undefined : `${DAYS[d]} ${slotClock(s)} · ${v} execuções`}
                      className="wd-heat__cell"
                      style={{ background: d === today && s === NOW ? "#93c5fd" : HEAT[level] }}
                    />
                  )
                })}
              </span>
            </Fragment>
          ))}
          {/* os dias e as horas só onde o widget é largo o bastante */}
          <span aria-hidden="true" className="wd-heat__corner" />
          <span aria-hidden="true" className="wd-heat__hours">
            {HOURS.map((h) => (
              <span key={h}>{h}</span>
            ))}
          </span>
        </div>
      </div>
    </Shell>
  )
}

/* ------------------------------------------------------------------ *
 * Status do sistema: o uptime numa faixa de página de status
 * ------------------------------------------------------------------ */

/** Os dias dos últimos 30 que tiveram incidente. */
const INCIDENTS: Record<number, Tone> = { 8: "warn", 21: "warn" }

function Health() {
  const t = useTick(5000)
  const degraded = t % 6 === 5
  return (
    <Shell title="Status do sistema" meta="30 dias">
      <Big unit="uptime" unitWide>
        99,98%
      </Big>
      <p className="wd-status" data-tone={degraded ? "warn" : undefined}>
        <Dot tone={degraded ? "warn" : "ok"} pulse />
        <span className="wd-truncate">{degraded ? "Desempenho degradado" : "Tudo funcionando"}</span>
      </p>
      <div className="wd-foot">
        <div
          role="img"
          aria-label="Uptime nos últimos 30 dias: 28 dias funcionando normalmente e 2 dias com desempenho degradado."
          className="wd-uptime"
        >
          {Array.from({ length: 30 }, (_, i) => (
            <span key={i} data-incident={INCIDENTS[i] ? "" : undefined} />
          ))}
        </div>
      </div>
    </Shell>
  )
}

/* ------------------------------------------------------------------ *
 * Custo total
 * ------------------------------------------------------------------ */

function Cost() {
  const t = useTick(3000)
  const days = Array.from({ length: 14 }, (_, i) => Math.round(9 + noise(i * 5) * 7 + i * 0.35))
  // a barra de hoje e o total do mês andam e depois voltam, para a escala se manter
  days[13] = Math.round(12 + (t % 30) * 0.2)
  const month = 184.2 + (t % 30) * 0.07
  const max = Math.max(...days)
  return (
    <Shell
      title="Custo total"
      meta={<Delta value={8} against="em relação ao mês passado" suffix="vs mês" good="down" />}
    >
      <Big unit="no mês" unitWide>
        US$ {month.toFixed(0)}
      </Big>
      <div
        role="img"
        aria-label={`Custo por dia nos últimos 14 dias, entre US$ ${Math.min(...days)} e US$ ${max}. Hoje, US$ ${days[13]}.`}
        className="wd-bars"
      >
        {days.map((d, i) => (
          <span
            key={i}
            style={{
              height: `${(d / max) * 100}%`,
              background: i === days.length - 1 ? ACCENT : undefined,
            }}
          />
        ))}
      </div>
    </Shell>
  )
}

/* ------------------------------------------------------------------ *
 * Erros
 * ------------------------------------------------------------------ */

function Failures() {
  const t = useTick(5000)
  const causes = [
    { name: "timeout", count: 9 + (Math.floor(t / 3) % 5) },
    { name: "rate-limit", count: 7 },
    { name: "tool-error", count: 5 + (Math.floor(t / 5) % 4) },
  ]
  const total = causes.reduce((a, c) => a + c.count, 0) + 2
  return (
    <Shell title="Erros" meta="24h">
      <Big unit={`${dec((total / 1262) * 100, 1)}% das execuções`} unitWide>
        {total}
      </Big>
      <dl className="wd-list">
        {causes.map((c, i) => (
          <Row key={c.name} value={c.count}>
            <Dot tone={i === 0 ? "err" : "idle"} />
            {c.name}
          </Row>
        ))}
      </dl>
    </Shell>
  )
}

/* ------------------------------------------------------------------ *
 * Traces recentes
 * ------------------------------------------------------------------ */

const AGENTS = ["research_agent", "support_agent", "code_agent", "planner", "reviewer"]

function trace(n: number) {
  const r = noise(n * 3)
  const tone: Tone = r > 0.9 ? "err" : r > 0.8 ? "warn" : "ok"
  return {
    n,
    id: `tr_${Math.floor(noise(n) * 0xffffff)
      .toString(16)
      .padStart(6, "0")}`,
    agent: AGENTS[Math.floor(noise(n * 7) * AGENTS.length)],
    ms: 400 + noise(n * 13) * 3200,
    tone,
  }
}

const TRACE_WORD: Record<Tone, string> = {
  ok: "sucesso",
  warn: "lento",
  err: "erro",
  idle: "pendente",
}

function Traces() {
  const t = useTick(2200)
  const rows = Array.from({ length: 4 }, (_, i) => trace(t + 40 - i))
  const longest = 3600
  return (
    <Shell
      title="Traces recentes"
      meta={
        <span className="wd-live">
          <Dot tone="ok" pulse />
          ao vivo
        </span>
      }
    >
      <Big unit="p50">{duration(median(rows.map((r) => r.ms)))}</Big>
      <ol aria-label="As execuções mais recentes dos agentes" className="wd-traces">
        {rows.map((r, i) => (
          <li key={r.n} data-first={i === 0 || undefined} data-rank={i}>
            <Dot tone={r.tone} />
            <span className="wd-truncate">
              {r.id}
              <span className="wd-sr">
                , {TRACE_WORD[r.tone]}, {r.agent},
              </span>
            </span>
            <span aria-hidden="true" className="wd-traces__agent wd-truncate">
              {r.agent}
            </span>
            <span aria-hidden="true" className="wd-traces__track">
              <span style={{ width: `${(r.ms / longest) * 100}%` }} />
            </span>
            <span className="wd-num">{duration(r.ms)}</span>
          </li>
        ))}
      </ol>
    </Shell>
  )
}

/* ------------------------------------------------------------------ *
 * Evals
 * ------------------------------------------------------------------ */

const EVALS = [
  { name: "Fidelidade", value: 0.94 },
  { name: "Relevância", value: 0.89 },
  { name: "Correção", value: 0.91 },
]

function Evals() {
  const score = EVALS.reduce((a, e) => a + e.value, 0) / EVALS.length
  return (
    <Shell title="Nota das evals">
      <div className="wd-score">
        <Big>{dec(score, 2)}</Big>
        <span className="wd-delta" data-tone="ok">
          <span aria-hidden="true">↑ </span>0,03
          <span className="wd-sr"> desde o experimento anterior</span>
        </span>
      </div>
      <dl className="wd-list">
        {EVALS.map((e) => (
          <Row key={e.name} value={dec(e.value, 2)}>
            {e.name}
          </Row>
        ))}
      </dl>
    </Shell>
  )
}

/* ------------------------------------------------------------------ *
 * Ferramentas
 * ------------------------------------------------------------------ */

const TOOLS = [
  { name: "web_search", calls: 412 },
  { name: "code_interpreter", calls: 268 },
  { name: "sql_query", calls: 197 },
  { name: "retrieve_docs", calls: 143 },
]

function Tools() {
  const t = useTick(3000)
  const rows = TOOLS.map((tool, i) => ({
    ...tool,
    calls: tool.calls + Math.floor((t % 50) * (4 - i) * 0.6),
  }))
  const max = Math.max(...rows.map((r) => r.calls))
  const total = rows.reduce((a, r) => a + r.calls, 0)
  return (
    <Shell title="Chamadas de ferramentas" meta="24h">
      <Big>{fmt(total)}</Big>
      <table className="wd-tools">
        <caption className="wd-sr">Chamadas de ferramentas nas últimas 24 horas</caption>
        <thead className="wd-sr">
          <tr>
            <th scope="col">ferramenta</th>
            <th scope="col">parcela</th>
            <th scope="col">chamadas</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.name} data-first={i === 0 || undefined} data-rank={i}>
              <th scope="row" className="wd-truncate">
                {r.name}
              </th>
              <td>
                <span aria-hidden="true" className="wd-tools__track">
                  <span style={{ width: `${(r.calls / max) * 100}%` }} />
                </span>
              </td>
              <td className="wd-num">{r.calls}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Shell>
  )
}

/* ------------------------------------------------------------------ *
 * Tokens por modelo (os modelos são fictícios)
 * ------------------------------------------------------------------ */

const MODELS = [
  { name: "atlas-pro-3", share: 0.52, swatch: ACCENT },
  { name: "atlas-mini-3", share: 0.27, swatch: "rgba(96, 165, 250, .55)" },
  { name: "atlas-max-3", share: 0.13, swatch: "rgba(96, 165, 250, .3)" },
  { name: "embed-v3", share: 0.08, swatch: "rgba(250, 250, 250, .2)" },
]

function Models() {
  return (
    <Shell title="Uso de tokens" meta="por modelo · 24h">
      <Big unit="tokens">12,3 mi</Big>
      <dl className="wd-models">
        {MODELS.map((m) => (
          <Row key={m.name} value={`${Math.round(m.share * 100)}%`}>
            <span aria-hidden="true" className="wd-swatch" style={{ background: m.swatch }} />
            <span className="wd-truncate">{m.name}</span>
          </Row>
        ))}
      </dl>
      <div
        role="img"
        aria-label={`Parcela dos tokens: ${MODELS.map((m) => `${m.name} ${Math.round(m.share * 100)}%`).join(", ")}.`}
        className="wd-share"
      >
        {MODELS.map((m) => (
          <span key={m.name} style={{ width: `${m.share * 100}%`, background: m.swatch }} />
        ))}
      </div>
    </Shell>
  )
}

/* ------------------------------------------------------------------ *
 * Painel
 * ------------------------------------------------------------------ */

const VIEWS: Record<Kind, () => ReactNode> = {
  runs: Runs,
  health: Health,
  cost: Cost,
  failures: Failures,
  traces: Traces,
  evals: Evals,
  tools: Tools,
  models: Models,
}

const renderWidget = (item: Widget) => {
  const View = VIEWS[item.kind]
  return <View />
}

export default function DraggableWidgetGridDemo() {
  const [live, setLive] = useState(true)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setLive(false)
  }, [])

  return (
    <main className="wd-root">
      {/* o CSS cru: como filho de texto, o SSR do React 18 escaparia as aspas e quebraria os seletores */}
      <style dangerouslySetInnerHTML={{ __html: DEMO_CSS }} />
      <div className="wd-frame">
        <p className="wd-hint">
          <span className="wd-hint__mouse">Arraste os widgets para montar o seu painel.</span>
          <span className="wd-hint__touch">Toque e segure um widget, depois arraste para montar o seu painel.</span>
        </p>
        <section aria-labelledby="painel-agentes-titulo">
          <h2 id="painel-agentes-titulo" className="wd-sr">
            Observabilidade dos agentes
          </h2>
          <LiveContext.Provider value={live}>
            <DraggableWidgetGrid items={WIDGETS} renderItem={(item) => renderWidget(item as Widget)} />
          </LiveContext.Provider>
        </section>
      </div>
    </main>
  )
}

const DEMO_CSS = `
/* a página da demo: o fundo, a fonte monoespaçada do sistema e as cores dos widgets (as variáveis --dwg-* da grade) */
.wd-root {
  --wd-fg: #fafafa;
  --wd-muted: #a1a1aa;
  --dwg-card: #141417;
  --dwg-card-foreground: #fafafa;
  --dwg-border: #27272a;
  --dwg-ring: #d4d4d8;
  --dwg-landed: rgba(250, 250, 250, .4);
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  width: 100%;
  min-height: 100svh;
  margin: 0;
  padding: 48px 16px;
  background: #0a0a0b;
  color: var(--wd-fg);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, "Liberation Mono", monospace;
  font-size: 16px;
  font-style: normal;
  font-weight: 400;
  line-height: 1.5;
  letter-spacing: normal;
  text-align: left;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
.wd-root *, .wd-root *::before, .wd-root *::after { box-sizing: border-box; }
.wd-root :where(p, h2, h3, dl, dd, ol, li, table, caption, th, td) { margin: 0; padding: 0; }
.wd-frame { width: 100%; max-width: 1180px; }

.wd-hint { margin-bottom: 16px; font-size: 14px; color: var(--wd-muted); }
.wd-hint__touch { display: none; }
@media (pointer: coarse) {
  .wd-hint__mouse { display: none; }
  .wd-hint__touch { display: inline; }
}

.wd-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.wd-truncate { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.wd-muted { color: var(--wd-muted); }
.wd-num { text-align: right; font-variant-numeric: tabular-nums; }

/* o miolo de cada widget: título, número grande e o gráfico no pé. As medidas internas seguem a largura do widget */
.wd-shell {
  container-type: inline-size;
  display: flex;
  flex-direction: column;
  gap: 16px;
  height: 100%;
  padding: 16px;
}
@media (min-width: 640px) {
  .wd-shell { padding: 22px; }
}
.wd-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  font-size: 14px;
  line-height: 1;
}
.wd-title {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  font-weight: inherit;
  letter-spacing: .1em;
  text-transform: uppercase;
  color: var(--wd-muted);
}
.wd-meta { flex-shrink: 0; color: var(--wd-muted); }
.wd-body { display: flex; flex: 1; flex-direction: column; min-height: 0; }
.wd-foot { margin-top: auto; }

.wd-big {
  font-size: 28px;
  font-weight: 400;
  line-height: 1;
  letter-spacing: -.025em;
  color: var(--wd-fg);
  font-variant-numeric: tabular-nums;
}
@container (min-width: 240px) {
  .wd-big { font-size: 30px; }
}
.wd-unit { font-size: 13px; letter-spacing: normal; color: var(--wd-muted); }
/* a unidade que só cabe nos widgets largos: escondida da tela (o leitor de tela lê), e de volta a partir de 200 px */
.wd-unit[data-wide] { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; }
@container (min-width: 200px) {
  .wd-unit[data-wide] { position: static; width: auto; height: auto; margin: 0; overflow: visible; clip: auto; white-space: normal; }
}

.wd-delta { font-size: 14px; font-variant-numeric: tabular-nums; }
[data-tone="ok"].wd-delta { color: #34d399; }
[data-tone="err"].wd-delta { color: #fb7185; }

/* o ponto de status, com o pulso */
.wd-dot { position: relative; display: inline-flex; flex-shrink: 0; width: 8px; height: 8px; --wd-dot: rgba(161, 161, 170, .6); }
.wd-dot[data-tone="ok"] { --wd-dot: #10b981; }
.wd-dot[data-tone="warn"] { --wd-dot: #f59e0b; }
.wd-dot[data-tone="err"] { --wd-dot: #f43f5e; }
.wd-dot__core { position: relative; width: 8px; height: 8px; border-radius: 999px; background: var(--wd-dot); }
.wd-dot__ping { position: absolute; inset: 0; border-radius: 999px; background: var(--wd-dot); opacity: .5; animation: wd-ping 1s cubic-bezier(0, 0, .2, 1) infinite; }
@keyframes wd-ping {
  75%, 100% { transform: scale(2); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .wd-dot__ping { display: none; }
}

.wd-row { display: flex; align-items: center; gap: 8px; font-size: 13px; }
.wd-row dt { display: flex; align-items: center; gap: 8px; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--wd-fg); }
.wd-row dd { margin-left: auto; color: var(--wd-muted); font-variant-numeric: tabular-nums; }
.wd-list { display: flex; flex-direction: column; gap: 8px; margin-top: auto; }

/* execuções: o mapa de calor */
.wd-heat { display: grid; grid-template-columns: minmax(0, 1fr); align-items: center; gap: 3px 12px; }
.wd-heat__day { display: none; font-size: 12px; line-height: 1; color: var(--wd-muted); }
.wd-heat__day[data-today] { color: var(--wd-fg); }
.wd-heat__row { display: grid; grid-template-columns: repeat(32, minmax(0, 1fr)); gap: 3px; }
.wd-heat__cell { aspect-ratio: 1; border-radius: 2.5px; transition: background-color .7s cubic-bezier(.4, 0, .2, 1); }
.wd-heat__corner { display: none; }
.wd-heat__hours { display: none; grid-template-columns: repeat(4, minmax(0, 1fr)); margin-top: 8px; font-size: 12px; color: var(--wd-muted); }
@container (min-width: 480px) {
  .wd-heat { grid-template-columns: auto minmax(0, 1fr); }
  .wd-heat__day, .wd-heat__corner { display: block; }
  .wd-heat__hours { display: grid; }
}

/* status do sistema */
.wd-status { display: flex; align-items: center; gap: 8px; margin-top: 12px; font-size: 13px; color: var(--wd-fg); }
.wd-status[data-tone="warn"] { color: #fcd34d; }
.wd-uptime { display: flex; gap: 2px; height: 20px; }
.wd-uptime > span { flex: 1; border-radius: 1.5px; background: rgba(250, 250, 250, .15); }
.wd-uptime > span[data-incident] { background: rgba(251, 191, 36, .8); }
@container (min-width: 240px) {
  .wd-uptime { height: 24px; }
}

/* custo: as barras dos dias */
.wd-bars { display: flex; align-items: flex-end; gap: 3px; height: 40px; margin-top: auto; }
.wd-bars > span { flex: 1; border-radius: 999px; background: rgba(250, 250, 250, .15); transition: height .7s cubic-bezier(.4, 0, .2, 1); }

/* traces: as linhas que só aparecem com espaço, das mais novas para as mais velhas */
.wd-live { display: flex; align-items: center; gap: 6px; }
.wd-traces { display: flex; flex-direction: column; gap: 8px; margin-top: auto; padding: 0; list-style: none; font-size: 13px; }
.wd-traces > li { display: grid; grid-template-columns: 6px minmax(0, 1fr) 60px; align-items: center; gap: 12px; color: var(--wd-muted); }
.wd-traces > li[data-first] { color: var(--wd-fg); }
.wd-traces > li[data-rank="2"], .wd-traces > li[data-rank="3"] { display: none; }
.wd-traces__agent, .wd-traces__track { display: none; }
.wd-traces__track { height: 3px; border-radius: 999px; background: rgba(250, 250, 250, .1); }
.wd-traces__track > span { display: block; height: 100%; border-radius: 999px; background: rgba(250, 250, 250, .25); }
li[data-first] .wd-traces__track > span { background: ${ACCENT}; }
@container (min-width: 360px) {
  .wd-traces > li[data-rank="2"] { display: grid; }
}
@container (min-width: 440px) {
  .wd-traces > li { grid-template-columns: 6px 84px minmax(0, 1fr) 26% 60px; }
  .wd-traces__agent, .wd-traces__track { display: block; }
}
@container (min-width: 520px) {
  .wd-traces > li[data-rank="3"] { display: grid; }
}

/* evals */
.wd-score { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 10px; }

/* ferramentas: a tabela com as barras */
.wd-tools { width: 100%; margin-top: auto; table-layout: fixed; border-collapse: collapse; border-spacing: 0; text-align: left; font-size: 13px; }
.wd-tools th, .wd-tools td { padding: 6px 0; }
.wd-tools tbody th { width: 140px; padding-right: 12px; font-weight: 400; color: var(--wd-muted); }
.wd-tools tr[data-first] th { color: var(--wd-fg); }
.wd-tools td.wd-num { width: 56px; color: var(--wd-muted); }
.wd-tools tr[data-rank="2"], .wd-tools tr[data-rank="3"] { display: none; }
.wd-tools__track { display: block; height: 3px; border-radius: 999px; background: rgba(250, 250, 250, .1); }
.wd-tools__track > span { display: block; height: 100%; border-radius: 999px; background: rgba(250, 250, 250, .25); transition: width .7s cubic-bezier(.4, 0, .2, 1); }
tr[data-first] .wd-tools__track > span { background: ${ACCENT}; }
@container (min-width: 360px) {
  .wd-tools tr[data-rank="2"] { display: table-row; }
}
@container (min-width: 520px) {
  .wd-tools tr[data-rank="3"] { display: table-row; }
}

/* tokens por modelo */
.wd-models { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 24px; margin-top: auto; }
.wd-swatch { flex-shrink: 0; width: 6px; height: 6px; border-radius: 999px; }
.wd-share { display: flex; gap: 3px; height: 3px; margin-top: 16px; }
.wd-share > span { height: 100%; border-radius: 999px; }

@media (prefers-reduced-motion: reduce) {
  .wd-heat__cell, .wd-bars > span, .wd-tools__track > span { transition: none; }
}
`
