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
