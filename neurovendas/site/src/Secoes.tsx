import { useEffect, useRef, useState } from 'react'
import { DIAS, FAQ, GATILHOS, MUDA, VIAS } from './dados'
import type { montaCerebro } from './cerebro3d'
import type { montaMultidao } from './fundos'
import { montaCerebro as criaCerebro } from './cerebro3d'
import feiraFoto from './feira.jpg?inline'
import { montaMultidao as criaMultidao } from './fundos'
import olhoFoto from './olho.jpg?inline'
import olhoVideo from './olho.mp4?inline'
import { calmo } from './palco'
import { montaRedes } from './redes3d'

const Icone = ({ d, className }: { d: string; className?: string }) => <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>

export function Cerebro() {
  const [n, set] = useState(0), [sem3d, setSem3d] = useState(false)
  const caixa = useRef<HTMLDivElement>(null), cv = useRef<HTMLCanvasElement>(null), bt = useRef<HTMLButtonElement[]>([]), motor = useRef<ReturnType<typeof montaCerebro>>(null)
  useEffect(() => {
    // o modelo só é montado quando a pessoa chega perto, para a página abrir rápido
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting || motor.current) return; io.disconnect(); motor.current = criaCerebro(caixa.current!, cv.current!, bt.current); if (motor.current) caixa.current!.dataset.pronto = ''; else setSem3d(true) }, { rootMargin: '900px' })
    io.observe(caixa.current!)
    return () => { io.disconnect(); motor.current?.fim(); motor.current = null }
  }, [])
  const vai = (i: number) => { set(i); motor.current?.escolhe(i) }
  const v = VIAS[n]
  return (
    <section id="cerebro" className="faixa cer" data-g=".12">
      <div className="cer__topo"><h2>Todo sim percorre um caminho</h2><p className="sub">Toque em um ponto e veja a conexão acender. Arraste para girar.</p></div>
      <div className="cer__palco" ref={caixa}>
        <canvas ref={cv} role="img" aria-label="Cérebro humano em 3D, de vidro, girando, com conexões neurais acesas por dentro" />
        {!sem3d && VIAS.map((p, i) => <button key={p.nome} ref={e => { if (e) bt.current[i] = e }} type="button" tabIndex={-1} aria-hidden="true" className={`cer__no${i === n ? ' on' : ''}${i === 1 || i === 2 ? ' cer__no--esq' : ''}`} onPointerEnter={() => motor.current?.segura(true)} onPointerLeave={() => motor.current?.segura(false)} onClick={() => vai(i)}><i /><span>{p.nome}</span></button>)}
        <div className="cer__info" aria-live="polite" key={n}><p className="cerebro__frase">“{v.frase}”</p><p>{v.onde}</p><p className="cer__virar">{v.virar}</p></div>
      </div>
      <div className="cer__pe"><div className="abas" role="group" aria-label="Caminhos">{VIAS.map((p, i) => <button key={p.nome} type="button" aria-pressed={i === n} onClick={() => vai(i)}>{p.nome}</button>)}</div>
        <p className="nota">A forma é de um cérebro humano real, medido por ressonância. Os caminhos são simplificados e as posições, aproximadas. O cérebro não tem um botão de compra.</p></div>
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

const TIPOS = [[['Investigar', 'Preciso ter certeza.', 'Informação clara e comparação honesta.'], ['Buscar segurança', 'E se eu me arrepender?', 'Garantia e contato depois da venda.']], [['Variar', 'Hoje quero outro.', 'Novidade e convite para provar.'], ['Repetir', 'O de sempre.', 'Facilidade e constância.']]]
export function Cliente() {
  const [preco, setPreco] = useState(0), [op, setOp] = useState(0), cv = useRef<HTMLCanvasElement>(null), motor = useRef<ReturnType<typeof montaMultidao> | null>(null)
  useEffect(() => { const m = criaMultidao(cv.current!); motor.current = m; return m.fim }, [])
  useEffect(() => motor.current?.escolhe(preco * 2 + op), [preco, op])
  const [nome, frase, ajuda] = TIPOS[preco][op]
  const escolha = (t: string, v: number, set: (n: number) => void, a: string[]) => <div className="escolha"><span>{t}</span><div className="abas" role="group" aria-label={t}>{a.map((x, i) => <button key={x} type="button" aria-pressed={v === i} onClick={() => set(i)}>{x}</button>)}</div></div>
  return (
    <section id="cliente" className="faixa" data-g="0"><div className="bloco gente">
      <canvas ref={cv} aria-hidden="true" />
      <div className="gente__cx"><h2>O mesmo cliente compra de quatro jeitos</h2><p className="sub">Muda conforme o que está em jogo. Monte a compra e veja o cliente acender na multidão.</p>{escolha('A compra é', preco, setPreco, ['Cara', 'Barata'])}{escolha('As opções são', op, setOp, ['Diferentes', 'Parecidas'])}</div>
      <div className="tipo" aria-live="polite"><div className="tipo__mapa" aria-hidden="true">{[0, 1, 2, 3].map(i => <i key={i} className={i === preco * 2 + op ? 'on' : ''} />)}</div><p className="tipo__frase">“{frase}”</p><h3>{nome}</h3><p>{ajuda}</p><p className="nota">Baseado no modelo de Henry Assael.</p></div>
    </div></section>
  )
}

// cada gatilho tem um desenho que se mexe e uma coisa para fazer hoje
const DESENHOS = [
  <><path d="M28 14h44c5 34-2 50-22 50S23 48 28 14Z" /><path className="g-onda" d="M29 36q11-7 21 0t21 0c-1 18-8 27-21 27S30 54 29 36Z" fill="currentColor" stroke="none" /><path d="M50 64v24M34 90h32" /></>,
  <><path d="M14 88V40L50 14l36 26v48Z" /><path className="g-porta" d="M40 88V56h20v32" fill="currentColor" /><path className="g-luz" d="M50 26v8M30 42l5 4M70 42l-5 4" /></>,
  <><path d="M50 16v72M32 90h36" /><g className="g-pesa"><path d="M14 34h72M14 34 4 58h20ZM86 34 76 58h20Z" /><circle cx="86" cy="51" r="5" fill="currentColor" /></g></>,
  <><circle className="g-toca" cx="50" cy="50" r="12" fill="currentColor" /><circle className="g-eco" cx="50" cy="50" r="24" /><circle className="g-eco g-eco2" cx="50" cy="50" r="38" /></>,
  <><path d="M12 82h76M12 82V16" /><path className="g-sobe" d="M14 76c18-2 26-50 40-52s16 42 32 48" pathLength={1} /><circle className="g-toca" cx="54" cy="24" r="5" fill="currentColor" /></>,
  <g className="g-muitos" fill="currentColor" stroke="none">{Array.from({ length: 25 }, (_, i) => <circle key={i} cx={14 + (i % 5) * 18} cy={14 + Math.floor(i / 5) * 18} r="5.5" style={{ animationDelay: `${(i * 7) % 11 * 0.12}s` }} />)}</g>,
]
const HOJE = ['Diga por que o seu preço é esse antes de falar em desconto.', 'Entre na sua loja, ou abra a sua página, como se fosse cliente. Anote a primeira coisa que sentiu.', 'Pergunte: “o que acontece se você deixar como está?”', 'Coloque o produto na mão do cliente logo no começo da conversa.', 'Ligue uma semana depois da entrega e pergunte como foi.', 'Mostre três opções e diga qual você escolheria, e por quê.']
const Desenho = ({ i }: { i: number }) => <svg className="gat__des" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{DESENHOS[i]}</svg>
export function Gatilhos() {
  const [n, set] = useState(0), [dentro, setDentro] = useState(false)
  const volta = useRef<HTMLButtonElement>(null), cartas = useRef<HTMLButtonElement[]>([]), tocou = useRef(false)
  useEffect(() => { if (dentro) volta.current?.focus({ preventScroll: true }); else if (tocou.current) cartas.current[n]?.focus({ preventScroll: true }) }, [dentro])
  const abre = (i: number) => { if (i !== n) { set(i) } }
  const entra = (i: number) => { tocou.current = true; set(i); setDentro(true) }
  const anda = (d: number) => { const i = (n + d + 6) % 6; set(i) }
  return (
    <section id="gatilhos" className="faixa" data-g=".1"><div className="dentro">
      <div className="gat__topo"><div><h2>Seis coisas que mexem com a decisão</h2><p className="sub">Passe por cima ou toque para abrir. Clique para entrar.</p></div></div>
      {!dentro
        ? <div className="sanfona gat">{GATILHOS.map(([t, a], i) => <button key={t} ref={e => { if (e) cartas.current[i] = e }} type="button" aria-expanded={i === n} onPointerEnter={e => { if (e.pointerType === 'mouse') abre(i) }} onFocus={e => { if (e.currentTarget.matches(':focus-visible')) abre(i) }} onClick={() => (i === n ? entra(i) : abre(i))}
          onPointerMove={e => { if (e.pointerType !== 'mouse') return; const r = e.currentTarget.getBoundingClientRect(), s = e.currentTarget.style; s.setProperty('--x', `${((e.clientX - r.left) / r.width - 0.5) * 2}`); s.setProperty('--y', `${((e.clientY - r.top) / r.height - 0.5) * 2}`) }}><Desenho i={i} /><b>{t}</b><span hidden={i !== n}>{a}<em className="gat__entra">Entrar</em></span></button>)}</div>
        : <div className="gat__tela" onKeyDown={e => { if (e.key === 'Escape') setDentro(false); if (e.key === 'ArrowRight') anda(1); if (e.key === 'ArrowLeft') anda(-1) }}>
          <div className="gat__palco" key={n}><Desenho i={n} /></div>
          <div className="gat__txt" aria-live="polite"><h3>{GATILHOS[n][0]}</h3><p>{GATILHOS[n][1]} <b>{GATILHOS[n][2]}</b></p><p className="gat__hoje"><b>Faça hoje</b>{HOJE[n]}</p>
            <div className="gat__nav"><button ref={volta} type="button" onClick={() => setDentro(false)}>Voltar</button><button type="button" onClick={() => anda(-1)}>Anterior</button><button type="button" onClick={() => anda(1)}>Próxima</button></div></div>
        </div>}
    </div></section>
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
  const marca = () => { const x = feito ? ok.filter(i => i !== n) : [...ok, n]; set(x); try { localStorage.setItem(CHAVE, JSON.stringify(x)) } catch { /* sem armazenamento, vale só nesta visita */ } }
  return (
    <section id="feira" className="rua" data-g="0"><div className="rua__cx">
      <div className="rua__tit"><h2>A melhor escola de vendas pode não ter sala.</h2></div>
      <div className="rua__linha" ref={linha}>
        <div className="rua__txt">
          <p>Silvio Santos começou aos 14 anos, vendendo na rua. A sua Feira de 7 Dias começa hoje.</p>
          <div className="rua__dia"><p aria-live="polite"><b>Dia {n + 1}</b>{DIAS[n]}</p>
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

const SELOS = ['M12 4v16M8 20h8M5 7h14M5 7l-2.500 6h5ZM19 7l-2.500 6h5Z', 'M12 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7ZM5 20c.5-4 3-6 7-6s6.500 2 7 6', 'M10 3h4M11 3v6L5.500 18.500A1.600 1.600 0 0 0 7 21h10a1.600 1.600 0 0 0 1.500-2.500L13 9V3M8 15h8', 'M5 6h14v14H5ZM5 10h14M9 3v4M15 3v4M9 15l2 2 4-4', 'M12 20S4 15 4 9.500A4 4 0 0 1 12 8a4 4 0 0 1 8 1.500C20 15 12 20 12 20Z', 'M4 20h16M7 20v-5M12 20V10M17 20V5M14 7l3-3 3 3']
const CURTAS = ['Manipulação?', 'Não trabalho com vendas', 'É ciência?', 'Já está à venda?', 'Tenho vergonha', 'Vou vender mais?']
export function Perguntas() {
  const [n, set] = useState(0)
  return (
    <section id="perguntas" className="faixa" data-g=".1"><div className="dentro">
      <h2>O que você quer saber?</h2>
      <div className="duv">
        <div className="duv__tela" aria-live="polite" key={n}><Icone d={SELOS[n]} /><div><h3>{FAQ[n][0]}</h3><p>{FAQ[n][1]}</p></div></div>
        <ul>{FAQ.map(([a, b], i) => <li key={a}><button type="button" aria-pressed={i === n} onPointerEnter={e => { if (e.pointerType === 'mouse' && i !== n) { set(i) } }} onClick={() => { set(i) }}><Icone d={SELOS[i]} /><b>{CURTAS[i]}</b></button>{i === n && <div className="duv__aqui"><h3>{a}</h3><p>{b}</p></div>}</li>)}</ul>
      </div>
    </div></section>
  )
}
