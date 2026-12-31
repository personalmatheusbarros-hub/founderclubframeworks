import { useEffect, useRef } from 'react'
import { montaEntregaveis } from './vitrine-horizontal'

const CARDS = [
  ['Aulas gravadas', 'Método para abordar e conduzir', 'Aulas objetivas para aprender abordagem, qualificação, condução da conversa e fechamento, com mais segurança na prática.'],
  ['Scripts prontos', 'Estrutura para ganhar consistência', 'Roteiros aplicáveis para abrir conversas, apresentar valor, conduzir o lead e manter firmeza sem soar robótico.'],
  ['Mapa de objeções', 'Respostas para os bloqueios mais comuns', 'Direcionamentos para contornar preço, tempo, indecisão e comparação, com controle da conversa até a decisão.'],
  ['Plano de execução', 'Rotina para aplicar sem se perder', 'Uma direção clara para transformar conteúdo em rotina comercial, aplicar no dia a dia e acompanhar a evolução.'],
]
// cada card tem um desenho próprio na mesma matriz de 5 x 7 pontos: 1 é verde, 2 é branco
const ICONES = ['00100011101121111211112110111000100', '11111100011021110201102111000111111', '10001110110121000200012101101110001', '00001000110011101211112111111011100']
const Pontos = ({ m }: { m: string }) => (
  <svg className="entregavel__icone" viewBox="0 0 31 42" aria-hidden="true">{[...m].map((c, i) => <circle key={i} cx={3.5 + (i % 5) * 6} cy={3 + Math.floor(i / 5) * 6} r="2.3" fill={c === '2' ? '#fff' : '#5bc401'} opacity={c === '0' ? 0.16 : 1} />)}</svg>
)

export function Entregaveis() {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => montaEntregaveis(ref.current!), [])
  return (
    <section id="recebe" className="entregaveis" ref={ref} data-g="0">
      <div className="entregaveis__fixo">
        <div className="entregaveis__intro">
          <p className="entregaveis__olho">O que você recebe</p>
          <h2>Tudo o que precisa para vender melhor</h2>
          <p className="entregaveis__dica"><svg viewBox="0 0 22 22" aria-hidden="true">{Array.from({ length: 16 }, (_, i) => <circle key={i} cx={2 + (i % 4) * 6} cy={2 + Math.floor(i / 4) * 6} r="1.7" style={{ animationDelay: `${Math.floor(i / 4) * 0.18}s` }} />)}</svg><span>Continue descendo<em>para ver os entregáveis</em></span></p>
        </div>
        <div className="entregaveis__janela"><div className="entregaveis__trilha">
          {CARDS.map(([t, s, d], i) => <article className="entregavel" key={t}><header><Pontos m={ICONES[i]} /><span>{i + 1}.0</span></header><div><h3>{t}<small>{s}</small></h3><p>{d}</p></div></article>)}
        </div></div>
        <nav className="entregaveis__bullets" aria-label="Entregáveis" />
      </div>
    </section>
  )
}
