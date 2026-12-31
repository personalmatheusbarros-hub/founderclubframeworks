import { useEffect, useRef, type ReactNode } from 'react'
import { mountMetalRing } from './metal-ring'

const Seta = () => (
  <svg viewBox="0 0 16 16">
    <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/** O botão Mercúrio. Com href é um link; sem href, um botão (type submit serve ao formulário). */
export function MetalButton({ children, href, type = 'button' }: { children: ReactNode; href?: string; type?: 'button' | 'submit' }) {
  const metalRef = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = metalRef.current!
    let off: (() => void) | undefined
    let alive = true
    let timer = 0
    const start = () =>
      mountMetalRing(el)
        .then(d => (alive ? (off = d) : d()))
        .catch(err => console.warn('metal: ficou o anel liso', err))
    // o texto define o tamanho da máscara: espera as fontes; fora da tela, espera chegar perto
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      document.fonts.ready.then(() => { if (alive) timer = window.setTimeout(start, 250) })
    }, { rootMargin: '400px' })
    io.observe(el)
    return () => { alive = false; io.disconnect(); clearTimeout(timer); off?.() }
  }, [])
  const dentro = (
    <>
      <span ref={metalRef} className="metal-btn__metal" aria-hidden="true" />
      <span className="metal-btn__label">{children}</span>
      <span className="metal-btn__orb" aria-hidden="true"><Seta /><Seta /></span>
    </>
  )
  return href ? <a className="metal-btn" href={href}>{dentro}</a> : <button className="metal-btn" type={type}>{dentro}</button>
}
