import { anima, calmo, sorteio } from './palco'

const lona = (cv: HTMLCanvasElement) => { const k = Math.min(devicePixelRatio || 1, 1.5), w = cv.clientWidth, h = cv.clientHeight, novo = cv.width !== Math.round(w * k) || cv.height !== Math.round(h * k); if (novo) { cv.width = Math.round(w * k); cv.height = Math.round(h * k) } const c = cv.getContext('2d')!; c.setTransform(k, 0, 0, k, 0, 0); return { c, w, h, novo } }

/** A multidão: fileiras de gente de costas. A pessoa acesa é o mesmo cliente, em outro lugar. */
export function montaMultidao(cv: HTMLCanvasElement) {
  let quem = 0
  const pessoa = (c: CanvasRenderingContext2D, x: number, y: number, s: number, tipo: number) => {
    c.beginPath(); c.ellipse(x, y - s * 0.62, s * 0.235, s * 0.3, 0, 0, 7)
    if (tipo % 4 === 1) c.ellipse(x, y - s * 0.96, s * 0.11, s * 0.1, 0, 0, 7)
    c.fill()
    if (tipo % 4 === 2) { c.beginPath(); c.moveTo(x - s * 0.27, y - s * 0.68); c.bezierCurveTo(x - s * 0.34, y - s * 1.06, x + s * 0.34, y - s * 1.06, x + s * 0.27, y - s * 0.68); c.lineTo(x + s * 0.31, y - s * 0.12); c.lineTo(x - s * 0.31, y - s * 0.12); c.fill() }
    c.beginPath(); c.moveTo(x - s * 0.1, y - s * 0.45); c.lineTo(x - s * 0.11, y - s * 0.28); c.bezierCurveTo(x - s * 0.34, y - s * 0.2, x - s * 0.54, y - s * 0.16, x - s * 0.6, y + s * 0.16); c.lineTo(x - s * 0.66, y + s * 4); c.lineTo(x + s * 0.66, y + s * 4); c.lineTo(x + s * 0.6, y + s * 0.16); c.bezierCurveTo(x + s * 0.54, y - s * 0.16, x + s * 0.34, y - s * 0.2, x + s * 0.11, y - s * 0.28); c.lineTo(x + s * 0.1, y - s * 0.45); c.fill()
  }
  const FILAS = 6, acesa = [[1, 0.24], [2, 0.57], [1, 0.8], [2, 0.38]]
  let brilho = 0
  const laco = anima(cv, t => {
    const { c, w, h } = lona(cv); brilho = Math.min(1, brilho + 0.05); if (calmo()) brilho = 1
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#9fdc4c'); g.addColorStop(0.28, '#4f8f1d'); g.addColorStop(1, '#0c1f05'); c.fillStyle = g; c.fillRect(0, 0, w, h)
    for (let f = 0; f < FILAS; f++) {
      const k = f / (FILAS - 1), s = (62 + k * 110) * Math.max(0.6, Math.min(1.25, w / 1300)), passo = s * 1.12, y = Math.min(h * 0.3, w * 0.085 + 60) + k * h * 0.66, rola = calmo() ? 0 : Math.sin(t * 0.09 + f) * 26 * (0.4 + k), r = sorteio(f * 91 + 5), n = Math.ceil(w / passo) + 3
      const alvo = Math.round((acesa[quem][1] * w) / passo) + 1
      for (let i = 0; i < n; i++) {
        const a = r(), b = r(), x = (i - 1) * passo + (a - 0.5) * s * 0.3 + rola, yy = y + (b - 0.5) * s * 0.3 + (calmo() ? 0 : Math.sin(t * 1.1 + a * 20) * s * 0.018), on = f === acesa[quem][0] && i === alvo
        const q = Math.round(112 - k * 104 + a * 16); c.fillStyle = `rgb(${Math.round(q * 0.44)},${q},${Math.round(q * 0.24)})`
        if (on) { c.save(); c.shadowColor = '#b9ff4a'; c.shadowBlur = 46 * brilho; c.fillStyle = `rgb(${60 + 185 * brilho},${100 + 155 * brilho},${40 + 170 * brilho})` }
        pessoa(c, x, yy, s, Math.floor(b * 12)); if (on) c.restore()
      }
      const nv = c.createLinearGradient(0, y - s, 0, y + s * 1.3); nv.addColorStop(0, 'rgba(70,130,25,0)'); nv.addColorStop(1, `rgba(70,130,25,${0.34 * (1 - k)})`); c.fillStyle = nv; c.fillRect(0, y - s, w, s * 2.3)
    }
  }, 30)
  return { escolhe(i: number) { quem = i; brilho = 0; laco.pede() }, fim: laco.fim }
}

/** O mapa: uma malha de caminhos neurais com uma rota acesa até o formulário. */
export function montaMapa(cv: HTMLCanvasElement) {
  type No = { x: number; y: number; r: number; l: number }
  let nos: No[] = [], vias: { a: number; b: number; cx: number; cy: number; rota: boolean; f: number }[] = [], rota: number[] = [], mx = -999, my = -999, fixo: HTMLCanvasElement | null = null
  const faz = (w: number, h: number) => {
    const r = sorteio(21); nos = []; vias = []
    const d = Math.max(74, Math.min(128, w / 12))
    for (let t = 0; t < 4000; t++) { const x = r() * (w + 160) - 80, y = r() * (h + 160) - 80; if (nos.every(n => Math.hypot(n.x - x, n.y - y) > d)) nos.push({ x, y, r: 2 + r() * 3.5, l: 0 }) }
    const tem = new Set<string>()
    nos.forEach((n, i) => nos.map((m, j) => [Math.hypot(n.x - m.x, n.y - m.y), j]).sort((a, b) => a[0] - b[0]).slice(1, 4).forEach(([L, j]) => { const k = [i, j].sort((a, b) => a - b).join(); if (tem.has(k)) return; tem.add(k); const m = nos[j]; vias.push({ a: i, b: j, cx: (n.x + m.x) / 2 + (r() - 0.5) * L * 0.55, cy: (n.y + m.y) / 2 + (r() - 0.5) * L * 0.55, rota: false, f: r() }) }))
    // menor caminho da esquerda, embaixo, até a direita, em cima
    const perto = (x: number, y: number) => nos.reduce((m, n, i) => (Math.hypot(n.x - x, n.y - y) < Math.hypot(nos[m].x - x, nos[m].y - y) ? i : m), 0)
    const ini = perto(w * 0.03, h * 0.9), fim = perto(w * 0.97, h * 0.1), dist = nos.map(() => 1e9), vem = nos.map(() => -1), ab = new Set(nos.keys()); dist[ini] = 0
    while (ab.size) { let i = -1; for (const k of ab) if (i < 0 || dist[k] < dist[i]) i = k; ab.delete(i); for (const v of vias) { const j = v.a === i ? v.b : v.b === i ? v.a : -1; if (j < 0) continue; const L = dist[i] + Math.hypot(nos[i].x - nos[j].x, nos[i].y - nos[j].y); if (L < dist[j]) { dist[j] = L; vem[j] = i } } }
    rota = []; for (let i = fim; i >= 0; i = vem[i]) rota.unshift(i)
    for (const v of vias) { const i = rota.indexOf(v.a); v.rota = i >= 0 && (rota[i + 1] === v.b || rota[i - 1] === v.b); if (v.rota && rota[i - 1] === v.b) [v.a, v.b] = [v.b, v.a] }
    fixo = document.createElement('canvas'); fixo.width = w; fixo.height = h
    const c = fixo.getContext('2d')!; c.lineCap = 'round'
    for (const v of vias) {
      const a = nos[v.a], b = nos[v.b]; c.strokeStyle = 'rgba(120,200,50,.27)'; c.lineWidth = 7; c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo(v.cx, v.cy, b.x, b.y); c.stroke(); c.strokeStyle = 'rgba(175,250,90,.6)'; c.lineWidth = 1.3; c.stroke()
      for (let k = 0; k < 4; k++) { const t = 0.15 + r() * 0.7, u = 1 - t, x = u * u * a.x + 2 * u * t * v.cx + t * t * b.x, y = u * u * a.y + 2 * u * t * v.cy + t * t * b.y, g = r() * 7, L = 14 + r() * 32; c.strokeStyle = 'rgba(140,215,70,.26)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(g) * L * 0.6, y + Math.sin(g) * L * 0.6, x + Math.cos(g + 0.7) * L, y + Math.sin(g + 0.7) * L); c.stroke() }
    }
  }
  const em = (v: (typeof vias)[0], t: number) => { const a = nos[v.a], b = nos[v.b], u = 1 - t; return [u * u * a.x + 2 * u * t * v.cx + t * t * b.x, u * u * a.y + 2 * u * t * v.cy + t * t * b.y] }
  const laco = anima(cv, t => {
    const { c, w, h, novo } = lona(cv); if (novo || !fixo) faz(w, h)
    c.clearRect(0, 0, w, h); c.drawImage(fixo!, 0, 0); c.lineCap = 'round'
    for (const v of vias) {
      const a = nos[v.a], b = nos[v.b], q = Math.max(0, 1 - Math.hypot((a.x + b.x) / 2 - mx, (a.y + b.y) / 2 - my) / 230)
      if (v.rota || q > 0) { c.beginPath(); c.moveTo(a.x, a.y); c.quadraticCurveTo(v.cx, v.cy, b.x, b.y); c.strokeStyle = v.rota ? 'rgba(190,255,90,.28)' : `rgba(190,255,90,${q * 0.25})`; c.lineWidth = 11; c.stroke(); c.strokeStyle = v.rota ? '#c8ff5c' : `rgba(210,255,130,${q})`; c.lineWidth = v.rota ? 3 : 2; c.stroke() }
      const p = (t * 0.22 + v.f) % 1; if (!v.rota && v.f < 0.6) { const [x, y] = em(v, p); c.fillStyle = 'rgba(220,255,160,.85)'; c.beginPath(); c.arc(x, y, 1.9, 0, 7); c.fill() }
    }
    const pas = vias.filter(v => v.rota).sort((a, b) => rota.indexOf(a.a) - rota.indexOf(b.a))
    for (let k = 0; k < 3; k++) { const s = ((t * 0.09 + k / 3) % 1) * pas.length, v = pas[Math.floor(s)]; if (!v) continue; const [x, y] = em(v, s % 1), g = c.createRadialGradient(x, y, 0, x, y, 26); g.addColorStop(0, '#fff'); g.addColorStop(0.22, 'rgba(210,255,110,.9)'); g.addColorStop(1, 'rgba(160,255,60,0)'); c.fillStyle = g; c.fillRect(x - 26, y - 26, 52, 52) }
    nos.forEach((n, i) => { const na = rota.includes(i), q = Math.max(0, 1 - Math.hypot(n.x - mx, n.y - my) / 200); c.fillStyle = na || q > 0.1 ? '#d9ff8f' : '#4f9a1c'; c.beginPath(); c.arc(n.x, n.y, n.r + (na ? 3 : 0) + q * 5, 0, 7); c.fill(); if (na) { c.strokeStyle = 'rgba(217,255,143,.5)'; c.lineWidth = 1.5; c.beginPath(); c.arc(n.x, n.y, 13 + Math.sin(t * 2 + i) * 3, 0, 7); c.stroke() } })
  }, 40)
  const m = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top }
  addEventListener('pointermove', m, { passive: true })
  return () => { removeEventListener('pointermove', m); laco.fim() }
}
