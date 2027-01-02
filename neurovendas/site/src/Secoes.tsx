import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { DIAS, FAQ, GATILHOS, MUDA, VIAS } from './dados'
import feiraFoto from './feira.jpg?inline'
import cabeca from './fotos/cabeca.webp?inline'
import c0 from './fotos/cliente0.webp?inline'
import c1 from './fotos/cliente1.webp?inline'
import c2 from './fotos/cliente2.webp?inline'
import c3 from './fotos/cliente3.webp?inline'
import escuta from './fotos/escuta.webp?inline'
import g0 from './fotos/g0.webp?inline'
import g1 from './fotos/g1.webp?inline'
import g2 from './fotos/g2.webp?inline'
import g3 from './fotos/g3.webp?inline'
import g4 from './fotos/g4.webp?inline'
import g5 from './fotos/g5.webp?inline'
import multidao from './fotos/multidao.webp?inline'
import viaDoer from './fotos/via-doer.webp?inline'
import viaLembrar from './fotos/via-lembrar.webp?inline'
import viaQuerer from './fotos/via-querer.webp?inline'
import viaValer from './fotos/via-valer.webp?inline'
import olhoFoto from './olho.jpg?inline'
import olhoVideo from './olho.mp4?inline'
import { calmo } from './palco'
import { montaRedes } from './redes3d'

const LUZES = [viaQuerer, viaDoer, viaValer, viaLembrar]
/** A cabeça de vidro: a foto apagada embaixo e uma camada de luz por conexão. A escolhida acende e um sinal corre por ela. */
export function Cerebro() {
  const [n, set] = useState(0), palco = useRef<HTMLDivElement>(null), tocou = useRef(false)
  useEffect(() => {
    // sem ninguém mexendo, as conexões acendem uma de cada vez
    let vis = false
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; palco.current?.toggleAttribute('data-vivo', vis) }); io.observe(palco.current!)
    const id = calmo() ? 0 : setInterval(() => { if (vis && !tocou.current) set(i => (i + 1) % 4) }, 4200)
    return () => { io.disconnect(); clearInterval(id) }
  }, [])
  const vai = (i: number) => { tocou.current = true; set(i) }
  const v = VIAS[n]
  return (
    <section id="cerebro" className="cer" data-g="0">
      <div className="cer__topo"><h2>Todo sim percorre um caminho</h2><p className="sub">Cada conexão tem uma cor. Escolha uma e veja acender.</p></div>
      <div className="cer__palco" ref={palco} style={{ '--cor': v.cor } as CSSProperties} onPointerMove={e => { if (e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(), s = e.currentTarget.style; s.setProperty('--mx', `${(e.clientX - r.left) / r.width - 0.5}`); s.setProperty('--my', `${(e.clientY - r.top) / r.height - 0.5}`) }}>
        <div className="cer__foto"><img src={cabeca} alt="Cabeça humana de vidro, de perfil, com quatro feixes de conexões no cérebro: verde, vermelho, azul e laranja" />
          {LUZES.map((l, i) => <img key={i} src={l} alt="" className={`cer__via${i === n ? ' on' : ''}`} />)}
          <img key={n} src={LUZES[n]} alt="" className="cer__sinal" />
          {VIAS.map((p, i) => <button key={p.nome} type="button" tabIndex={-1} aria-hidden="true" className={`cer__no${i === n ? ' on' : ''}`} style={{ left: `${p.x}%`, top: `${p.y}%`, '--cor': p.cor } as CSSProperties} onClick={() => vai(i)} onPointerEnter={e => { if (e.pointerType === 'mouse') vai(i) }} />)}
        </div>
        <div className="cer__nomes" role="group" aria-label="Conexões">{VIAS.map((p, i) => <button key={p.nome} type="button" aria-pressed={i === n} style={{ '--cor': p.cor } as CSSProperties} onPointerEnter={e => { if (e.pointerType === 'mouse') vai(i) }} onClick={() => vai(i)}>{p.nome}</button>)}</div>
        <div className="cer__info" key={`i${n}`}><p className="cerebro__frase">“{v.frase}”</p><p>{v.onde}</p><p className="cer__virar">{v.virar}</p></div>
      </div>
      <p className="nota">Imagem ilustrativa: os caminhos são simplificados e as posições, aproximadas. O cérebro não tem um botão de compra.</p>
    </section>
  )
}

const LINHAS = [['Um', 'vendedor', 'entende', 'de', 'pessoas.'], ['Não', 'de', 'produtos.']]
export function Virada() {
  const fora = useRef<HTMLElement>(null), card = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const para = calmo(), letras = [...card.current!.querySelectorAll<HTMLElement>('i')]
    let p = 0, ult = 0
    const f = () => { const r = fora.current!.getBoundingClientRect(); p = para ? 1 : Math.min(1, Math.max(0, (-r.top / (r.height - innerHeight)) * 1.25)); card.current!.style.setProperty('--p', String(p)); ult = r.top < innerHeight * 0.7 ? performance.now() : 0 }
    f()
    // enquanto o cartão cresce, uma letra ou outra dá uma volta no próprio eixo; com a tela cheia, ninguém começa volta nova
    const gira = para ? 0 : setInterval(() => {
      if (p >= 0.995 || !ult || performance.now() - ult > 900) return
      const l = letras[Math.floor(Math.random() * letras.length)]; if (!l.getAnimations().length) l.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${Math.random() < 0.5 ? -360 : 360}deg)` }], { duration: 700 + Math.random() * 500, easing: 'cubic-bezier(.5,0,.2,1)' })
    }, 170)
    addEventListener('scroll', f, { passive: true }); addEventListener('resize', f)
    return () => { clearInterval(gira); removeEventListener('scroll', f); removeEventListener('resize', f) }
  }, [])
  return <section className="virada" ref={fora} data-g=".8"><div><div className="virada__card" ref={card}><h2 aria-label="Um vendedor entende de pessoas. Não de produtos.">{LINHAS.map((l, i) => <span key={i} aria-hidden="true" className={i ? 'virada__l virada__l--it' : 'virada__l'}>{l.map((w, j) => <span key={j}><b>{[...w].map((c, k) => <i key={k}>{c}</i>)}</b>{' '}</span>)}</span>)}</h2></div></div></section>
}

const TIPOS = [
  { nome: 'Investigar', frase: 'Preciso ter certeza.', ajuda: 'Informação clara e comparação honesta.', quando: 'Compra cara, opções diferentes', cor: '#3d9bff', foto: c0, alt: 'Homem de óculos e braços cruzados, com olhar de análise' },
  { nome: 'Buscar segurança', frase: 'E se eu me arrepender?', ajuda: 'Garantia e contato depois da venda.', quando: 'Compra cara, opções parecidas', cor: '#ff5257', foto: c1, alt: 'Mulher com a mão no queixo, preocupada' },
  { nome: 'Variar', frase: 'Hoje quero outro.', ajuda: 'Novidade e convite para provar.', quando: 'Compra barata, opções diferentes', cor: '#3df05a', foto: c2, alt: 'Mulher jovem com sorriso curioso' },
  { nome: 'Repetir', frase: 'O de sempre.', ajuda: 'Facilidade e constância.', quando: 'Compra barata, opções parecidas', cor: '#ffab2e', foto: c3, alt: 'Homem tranquilo, sorrindo, com as mãos nos bolsos' },
]
/** Quatro pessoas de verdade na frente da multidão, cada uma piscando na sua cor. A escolhida fica acesa. */
export function Cliente() {
  const [n, set] = useState(0), t = TIPOS[n]
  return (
    <section id="cliente" className="povo" data-g="0" style={{ '--cor': t.cor } as CSSProperties}>
      <img className="povo__fundo" src={multidao} alt="" loading="lazy" />
      <div className="povo__tit"><h2>O mesmo cliente compra de quatro jeitos</h2><p className="sub">Muda conforme o que está em jogo. Escolha um cliente.</p></div>
      <div className="povo__fila">{TIPOS.map((x, i) => <button key={x.nome} type="button" aria-pressed={i === n} aria-label={`${x.nome}. ${x.alt}`} onPointerEnter={e => { if (e.pointerType === 'mouse') set(i) }} onClick={() => set(i)} style={{ '--cor': x.cor, '--f': `url(${x.foto})`, '--d': `${i * 0.9}s` } as CSSProperties}><span><img src={x.foto} alt="" /><i /></span><b>{x.nome}</b></button>)}</div>
      <div className="povo__info" aria-live="polite" key={n}><p className="povo__frase">“{t.frase}”</p><div><h3>{t.nome}</h3><p>{t.quando}</p></div><p>{t.ajuda}</p><p className="nota">Baseado no modelo de Henry Assael. Imagens ilustrativas.</p></div>
    </section>
  )
}

const CENAS = [g0, g1, g2, g3, g4, g5]
const HOJE = ['Diga por que o seu preço é esse antes de falar em desconto.', 'Entre na sua loja, ou abra a sua página, como se fosse cliente. Anote a primeira coisa que sentiu.', 'Pergunte: “o que acontece se você deixar como está?”', 'Coloque o produto na mão do cliente logo no começo da conversa.', 'Ligue uma semana depois da entrega e pergunte como foi.', 'Mostre três opções e diga qual você escolheria, e por quê.']
export function Gatilhos() {
  const [n, set] = useState(0), [dentro, setDentro] = useState(false)
  const volta = useRef<HTMLButtonElement>(null), cartas = useRef<HTMLButtonElement[]>([]), tocou = useRef(false)
  useEffect(() => { if (dentro) volta.current?.focus({ preventScroll: true }); else if (tocou.current) cartas.current[n]?.focus({ preventScroll: true }) }, [dentro])
  const entra = (i: number) => { tocou.current = true; set(i); setDentro(true) }
  const anda = (d: number) => set((n + d + 6) % 6)
  return (
    <section id="gatilhos" className="faixa faixa--larga" data-g="0">
      <h2>Seis coisas que mexem com a decisão</h2>
      {!dentro
        ? <div className="cena">{GATILHOS.map(([t, a], i) => <button key={t} ref={e => { if (e) cartas.current[i] = e }} type="button" aria-expanded={i === n} onPointerEnter={e => { if (e.pointerType === 'mouse') set(i) }} onFocus={e => { if (e.currentTarget.matches(':focus-visible')) set(i) }} onClick={() => (i === n ? entra(i) : set(i))}>
          <img src={CENAS[i]} alt="" loading="lazy" /><b>{t}</b><span hidden={i !== n}>{a}<em>Entrar</em></span></button>)}</div>
        : <div className="cena__tela" onKeyDown={e => { if (e.key === 'Escape') setDentro(false); if (e.key === 'ArrowRight') anda(1); if (e.key === 'ArrowLeft') anda(-1) }}>
          <img key={n} src={CENAS[n]} alt="" />
          <div className="cena__txt" aria-live="polite"><h3>{GATILHOS[n][0]}</h3><p>{GATILHOS[n][1]} <b>{GATILHOS[n][2]}</b></p><p className="cena__hoje"><b>Faça hoje</b>{HOJE[n]}</p>
            <div className="cena__nav"><button ref={volta} type="button" onClick={() => setDentro(false)}>Voltar</button><button type="button" onClick={() => anda(-1)}>Anterior</button><button type="button" onClick={() => anda(1)}>Próxima</button></div></div>
        </div>}
    </section>
  )
}

const CHAVE = 'feira-7-dias'
/** A foto sai do quadro ao lado do texto, desce e cresce até tomar a largura toda, no ritmo da rolagem. */
export function Feira() {
  const [ok, set] = useState<number[]>(() => { try { return JSON.parse(localStorage.getItem(CHAVE) || '[]') } catch { return [] } })
  const [n, setN] = useState(0), linha = useRef<HTMLDivElement>(null), ini = useRef<HTMLDivElement>(null), fim = useRef<HTMLDivElement>(null), foto = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let raf = 0
    const f = () => {
      raf = 0
      const s = foto.current!.style, a = ini.current!, b = fim.current!
      if (innerWidth < 768) { s.cssText = ''; return }
      const topo = linha.current!.getBoundingClientRect().top, bruto = Math.min(1, Math.max(0, (innerHeight * 0.34 - topo) / Math.min(innerHeight * 0.65, 460))), p = bruto * bruto * (3 - 2 * bruto), m = (x: number, y: number) => `${(x + (y - x) * p).toFixed(1)}px`
      s.top = m(a.offsetTop, b.offsetTop); s.left = m(a.offsetLeft, b.offsetLeft); s.width = m(a.offsetWidth, b.offsetWidth); s.height = m(a.offsetHeight, b.offsetHeight)
    }
    const pede = () => { raf ||= requestAnimationFrame(f) }
    f(); addEventListener('scroll', pede, { passive: true })
    const ro = new ResizeObserver(pede); ro.observe(linha.current!)
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', pede); ro.disconnect() }
  }, [])
  const feito = ok.includes(n)
  const anda = (d: number) => setN(i => Math.min(6, Math.max(0, i + d))), toque = useRef(0)
  const marca = () => { if (!feito && n < 6) setTimeout(() => setN(i => (i === n ? n + 1 : i)), 900); const x = feito ? ok.filter(i => i !== n) : [...ok, n]; set(x); try { localStorage.setItem(CHAVE, JSON.stringify(x)) } catch { /* sem armazenamento, vale só nesta visita */ } }
  return (
    <section id="feira" className="rua" data-g="0"><div className="rua__cx">
      <div className="rua__tit"><h2>A melhor escola de vendas pode não ter sala.</h2></div>
      <div className="rua__linha" ref={linha}>
        <div className="rua__txt">
          <p>Silvio Santos começou aos 14 anos, vendendo na rua. A sua Feira de 7 Dias começa hoje.</p>
          <div className="rua__dia">
            <div className="rua__trilho" onTouchStart={e => { toque.current = e.touches[0].clientX }} onTouchEnd={e => { const d = e.changedTouches[0].clientX - toque.current; if (Math.abs(d) > 40) anda(d < 0 ? 1 : -1) }}><ol style={{ transform: `translateX(${-n * 100}%)` }}>{DIAS.map((d, i) => <li key={i} aria-hidden={i !== n}><b>Dia {i + 1}</b>{d}</li>)}</ol></div>
            <div className="rua__setas"><button type="button" disabled={!n} onClick={() => anda(-1)}><span aria-hidden="true">←</span> Dia anterior</button><button type="button" disabled={n === 6} onClick={() => anda(1)}>Próximo dia <span aria-hidden="true">→</span></button></div>
            <div className="rua__dias" role="group" aria-label="Dias da feira">{DIAS.map((_, i) => <button key={i} type="button" aria-pressed={i === n} aria-label={`Dia ${i + 1}${ok.includes(i) ? ', feito' : ''}`} className={ok.includes(i) ? 'foi' : ''} onClick={() => setN(i)}>{i + 1}</button>)}</div>
            <button type="button" className="rua__rola" aria-pressed={feito} onClick={marca}><span>{feito ? 'Feito' : 'Já fiz este dia'}</span><span aria-hidden="true">{feito ? 'Desmarcar' : 'Marcar como feito'}</span></button>
            <p className="rua__conta" aria-live="polite">{ok.length === 7 ? 'Feira completa. Agora você já vende diferente.' : `${ok.length} de 7 dias feitos`}</p></div>
        </div>
        <div ref={ini} />
        <div className="rua__fim" ref={fim} />
        <div className="rua__foto" ref={foto}><img src={feiraFoto} alt="Feirante oferece um pedaço de laranja para um cliente provar" /></div>
      </div>
    </div></section>
  )
}

const PISCA = 0.75 // segundo do vídeo em que a pálpebra começa a fechar
export function Visao() {
  const [n, set] = useState(0), video = useRef<HTMLVideoElement>(null)
  useEffect(() => {
    const v = video.current!
    v.muted = true // o React não escreve o atributo, e sem ele o celular não toca sozinho
    // o Safari não toca vídeo embutido como texto: vira um arquivo na memória
    const [cab, dados] = olhoVideo.split(','), url = URL.createObjectURL(new Blob([Uint8Array.from(atob(dados), c => c.charCodeAt(0))], { type: cab.slice(5).split(';')[0] }))
    v.src = url
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !calmo()) v.play().catch(() => {}); else v.pause() })
    io.observe(v)
    return () => { io.disconnect(); v.removeAttribute('src'); v.load(); URL.revokeObjectURL(url) }
  }, [])
  const vai = (i: number) => { if (i === n) return; set(i); if (!calmo() && video.current!.readyState > 1) video.current!.currentTime = PISCA }
  return (
    <section id="visao" className="faixa" data-g="0"><div className="bloco visao">
      <div className="visao__olho"><video ref={video} poster={olhoFoto} muted loop playsInline preload="auto" aria-label="Olho azul de uma mulher, bem de perto, piscando" /></div>
      <div className="visao__txt"><h2>Depois que você enxerga, não dá para desver</h2>
        <ul>{MUDA.map(([a, b], i) => <li key={a}><button type="button" aria-expanded={i === n} onPointerEnter={e => { if (e.pointerType === 'mouse') vai(i) }} onClick={() => vai(i)}><b>{a}</b><span><span>{b}</span></span></button></li>)}</ul></div>
    </div></section>
  )
}

export function Mapa() {
  const cv = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let fim = () => {}
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fim = montaRedes(cv.current!) } }, { rootMargin: '900px' })
    io.observe(cv.current!)
    return () => { io.disconnect(); fim() }
  }, [])
  return <canvas ref={cv} className="fim__mapa" aria-hidden="true" />
}

export function Perguntas() {
  const [n, set] = useState(0)
  return (
    <section id="perguntas" className="ouve" data-g="0">
      <img src={escuta} alt="Vendedora ouvindo com atenção a pessoa à sua frente" loading="lazy" />
      <div className="ouve__txt"><h2>O que você quer saber?</h2>
        <ul>{FAQ.map(([a, b], i) => <li key={a}><button type="button" aria-expanded={i === n} onClick={() => set(i === n ? -1 : i)}><b>{a}</b><span><span>{b}</span></span></button></li>)}</ul></div>
    </section>
  )
}
