/** Laço de animação que só roda com o elemento na tela. Com movimento reduzido, pinta um quadro só. */
export const calmo = () => matchMedia('(prefers-reduced-motion:reduce)').matches
export function anima(el: Element, pinta: (t: number, dt: number) => void, fps = 60) {
  let raf = 0, vis = false, ult = 0, t = 0
  const para = calmo()
  const passo = (ms: number) => {
    raf = vis && !para ? requestAnimationFrame(passo) : 0
    if (!para && ms - ult < 1000 / fps - 3) return
    const dt = Math.min(0.05, (ms - ult) / 1000); ult = ms; t += dt
    pinta(para ? 6 : t, dt)
  }
  const pede = () => { if (!raf && vis) raf = requestAnimationFrame(passo) }
  const io = new IntersectionObserver(e => { vis = e[e.length - 1].isIntersecting; pede() }, { rootMargin: '80px' })
  io.observe(el)
  const ro = new ResizeObserver(pede); ro.observe(el)
  return { pede, fim: () => { io.disconnect(); ro.disconnect(); cancelAnimationFrame(raf) } }
}
/** sorteio com semente, para o desenho sair igual em toda visita */
export const sorteio = (s: number) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
