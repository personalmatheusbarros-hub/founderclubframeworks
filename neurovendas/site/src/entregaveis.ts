/** A vitrine horizontal, em JavaScript puro: a rolagem vertical move a trilha, os bullets levam à etapa e, abaixo de
 *  1024 px, o arraste lateral vira rolagem da página. Devolve a função de desmontar. */
export function montaEntregaveis(raiz: HTMLElement) {
  const q = <T extends HTMLElement>(s: string) => raiz.querySelector<T>(s)!
  const janela = q('.entregaveis__janela'), trilha = q('.entregaveis__trilha'), bolinhas = q('.entregaveis__bullets')
  const cards = [...trilha.querySelectorAll<HTMLElement>('.entregavel')]
  const calmo = matchMedia('(prefers-reduced-motion:reduce)')
  let inicio = 0, fim = 0, curso = 1, ativo = -1, raf = 0
  const topo = () => raiz.getBoundingClientRect().top + scrollY
  const progresso = () => Math.min(1, Math.max(0, (scrollY - topo()) / curso))
  // o progresso em que cada card fica no começo da janela (o último, no fim do percurso)
  const etapa = (i: number) => Math.min(1, Math.max(0, (inicio + cards[i].offsetLeft) / (inicio - fim)))
  const pinta = () => {
    raf = 0
    const p = progresso()
    trilha.style.transform = `translate3d(${inicio + (fim - inicio) * p}px,0,0)`
    let a = 0
    cards.forEach((_, i) => { if (p >= etapa(i) - 0.12) a = i })
    if (a !== ativo) { ativo = a; [...bolinhas.children].forEach((b, i) => b.setAttribute('aria-current', String(i === a))) }
  }
  const pede = () => { raf ||= requestAnimationFrame(pinta) }
  const mede = () => {
    curso = Math.max(1, raiz.offsetHeight - q('.entregaveis__fixo').offsetHeight)
    // no desktop o primeiro card nasce cortado pela borda da tela; no celular, já no lugar
    inicio = innerWidth >= 1024 ? Math.max(0, janela.clientWidth - cards[0].offsetWidth * 0.62) : 0
    fim = Math.min(0, janela.clientWidth - trilha.scrollWidth)
    ativo = -1
    pede()
  }
  const vai = (i: number) => scrollTo({ top: topo() + etapa(i) * curso, behavior: calmo.matches ? 'auto' : 'smooth' })
  bolinhas.replaceChildren(...cards.map((c, i) => {
    const b = document.createElement('button')
    b.type = 'button'
    b.setAttribute('aria-label', 'Ir para ' + c.querySelector('h3')!.firstChild!.textContent)
    b.onclick = () => vai(i)
    return b
  }))
  // o gesto: a horizontal é nossa; a vertical continua sendo a rolagem do navegador (touch-action: pan-y)
  let x = 0, x0 = 0, partida = 0, dedo = -1
  const desce = (e: PointerEvent) => { if (innerWidth >= 1024) return; dedo = e.pointerId; x = x0 = e.clientX; partida = ativo }
  const move = (e: PointerEvent) => {
    if (e.pointerId !== dedo) return
    const dx = e.clientX - x
    if (Math.abs(e.clientX - x0) < 8) return
    if (!janela.hasPointerCapture(dedo)) janela.setPointerCapture(dedo)
    x = e.clientX
    scrollBy({ top: (-dx * curso) / (inicio - fim), behavior: 'instant' })
  }
  const solta = (e: PointerEvent) => {
    if (e.pointerId !== dedo) return
    dedo = -1
    const total = e.clientX - x0
    if (e.type === 'pointerup' && Math.abs(total) > 40) vai(Math.min(cards.length - 1, Math.max(0, partida + (total < 0 ? 1 : -1))))
  }
  janela.addEventListener('pointerdown', desce)
  janela.addEventListener('pointermove', move)
  janela.addEventListener('pointerup', solta)
  janela.addEventListener('pointercancel', solta)
  addEventListener('scroll', pede, { passive: true })
  const ro = new ResizeObserver(mede)
  ro.observe(janela); ro.observe(trilha)
  mede()
  return () => { removeEventListener('scroll', pede); ro.disconnect(); cancelAnimationFrame(raf); janela.removeEventListener('pointerdown', desce); janela.removeEventListener('pointermove', move); janela.removeEventListener('pointerup', solta); janela.removeEventListener('pointercancel', solta) }
}
