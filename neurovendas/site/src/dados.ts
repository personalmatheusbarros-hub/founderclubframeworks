export const PERFIS = [
  { nome: 'Empurrador', forca: 'Tem coragem de pedir a venda', custo: 'Fala por cima do medo do cliente', cor: 'oklch(0.82 0.11 55)', cor2: 'oklch(0.7 0.15 30)', tinta: 'oklch(0.25 0.05 40)', texto: 'Você não tem medo do não. Só que o cliente sente a pressa antes de sentir a confiança.', semana: 'depois de cada objeção, faça uma pergunta antes de responder.' },
  { nome: 'Amigo', forca: 'Todo mundo gosta dele', custo: 'Tem medo de pedir a venda', cor: 'oklch(0.8 0.1 300)', cor2: 'oklch(0.64 0.15 285)', tinta: 'oklch(0.2 0.06 290)', texto: 'As pessoas adoram você e compram do outro. Você cuida tanto do clima que esquece de pedir.', semana: 'termine toda conversa com um próximo passo marcado.' },
  { nome: 'Especialista', forca: 'Sabe tudo do produto', custo: 'Responde o que ninguém perguntou', cor: 'oklch(0.86 0.07 220)', cor2: 'oklch(0.66 0.13 235)', tinta: 'oklch(0.22 0.05 240)', texto: 'Você sabe tanto que responde antes de escutar.', semana: 'só apresente depois de o cliente dizer, com as palavras dele, o que quer resolver.' },
  { nome: 'Decifrador', forca: 'Pergunta, percebe e adapta', custo: 'Pode ler demais e não fechar', cor: 'oklch(0.89 0.2 128)', cor2: 'oklch(0.74 0.17 145)', tinta: 'oklch(0.22 0.06 140)', texto: 'Você lê pessoas. O risco é ficar lendo e não virar a página.', semana: 'quando perceber o sim, peça.' },
]
export const QUIZ: [string, string[]][] = [
  ['O cliente diz “vou pensar”. Você:', ['Oferece uma condição só para hoje', 'Diz “sem problema, fica à vontade”', 'Explica de novo os benefícios', 'Pergunta o que ainda não está claro']],
  ['Nos primeiros cinco minutos, quem fala mais?', ['Eu, para conduzir', 'Os dois, conversando de tudo', 'Eu, apresentando', 'O cliente']],
  ['O cliente diz “está caro”. Seu primeiro impulso:', ['Rebater na hora', 'Dar desconto', 'Justificar com detalhes', 'Perguntar “caro em relação a quê?”']],
  ['Você perdeu uma venda. O que pensa?', ['Faltou insistir', 'Pelo menos ele gostou de mim', 'Ele não entendeu o produto', 'O que eu não percebi?']],
  ['O cliente fica em silêncio. Você:', ['Aproveita e fecha', 'Puxa outro assunto', 'Dá mais uma informação', 'Espera']],
  ['O que mais te elogiam?', ['Garra', 'Simpatia', 'Conhecimento', 'Saber ouvir']],
]
export const CURIOSIDADES = [
  { icone: 'M3 17c3-6 15-6 18 0M7 13v4M17 13v4M12 11.5V17', titulo: 'O aeroporto', detalhe: '10% mais tempo, 6% mais receita', valor: '+6%', vende: 'Dê um motivo para a pessoa ficar.', compra: 'Entre com lista e hora para sair.' },
  { icone: 'M12 3v18M3 12h18M6 6l12 12M18 6 6 18', titulo: 'A provinha', detalhe: 'Pizza com degustação, dado de quem degusta', valor: '+600%', vende: 'A prova derruba o risco.', compra: 'Prove e decida no fim do corredor.' },
  { icone: 'M12 5v14m0 0-6-6m6 6 6-6', titulo: 'A fome', detalhe: 'Gasto de 81 clientes, sem contar comida', valor: '+64%', vende: 'Não explore. Venda para quem está bem.', compra: 'Coma antes de sair.' },
  { icone: 'M12 3 4 7l8 4 8-4-8-4ZM4 12l8 4 8-4M4 17l8 4 8-4', titulo: 'O cartão', detalhe: 'Ativa mais a recompensa que o dinheiro', valor: '+ desejo', vende: 'Facilite para quem já decidiu.', compra: 'Imagine as notas saindo da mão.' },
]
export const VIAS = [
  { nome: 'Querer', frase: 'Eu quero', onde: 'Mesencéfalo até o núcleo accumbens', virar: 'Mostre o próximo passo, não tudo de uma vez.', d: 'M342 440C334 340 300 300 218 268', x: 218, y: 268 },
  { nome: 'Doer', frase: 'E se der errado?', onde: 'Ínsula e amígdala', virar: 'Diminua o risco antes de diminuir o preço.', d: 'M342 440C336 360 320 290 268 218', x: 268, y: 218 },
  { nome: 'Valer', frase: 'Vale a pena', onde: 'Pré-frontal medial e orbitofrontal', virar: 'Mude com o que o produto é comparado.', d: 'M342 440C320 330 220 320 112 226', x: 112, y: 226 },
  { nome: 'Lembrar', frase: 'Eu confio', onde: 'Hipocampo e pré-frontal lateral', virar: 'Ligue a algo que a pessoa já viveu.', d: 'M342 440C340 380 372 330 398 290', x: 398, y: 290 },
  { nome: 'Repetir', frase: 'O de sempre', onde: 'Gânglios da base', virar: 'Entre na rotina, ou apareça quando ela quebra.', d: 'M342 440C346 340 352 270 330 186', x: 330, y: 186 },
  { nome: 'Frear', frase: 'Deixa eu pensar', onde: 'Córtex pré-frontal', virar: 'Dê espaço. Um sim com calma tende a gerar menos arrependimento.', d: 'M342 440C350 250 260 150 160 142', x: 160, y: 142 },
]
export const GATILHOS = [
  ['O preço muda o gosto', 'O mesmo vinho pareceu melhor quando disseram que era mais caro.', 'Baixar o preço também comunica alguma coisa.'],
  ['O ambiente fala antes', 'O lugar influencia a escolha, e a maioria nem percebe.', 'Antes da sua primeira frase, o lugar já disse várias.'],
  ['Perder pesa mais', 'O estudo clássico foi refeito em 19 países. 94% dos itens se repetiram.', 'Mostre o que continua custando caro. Só se for verdade.'],
  ['Tocar aproxima', 'Só de encostar num objeto, a pessoa já o sente mais como dela.', 'Deixe experimentar antes de explicar.'],
  ['Querer não é gostar', 'A dopamina está mais ligada ao desejo do que ao prazer.', 'A compra começa na expectativa. A volta depende da entrega.'],
  ['Opção demais trava', 'Principalmente quando a escolha é difícil e a pessoa não sabe o que quer.', 'Ajude a escolher. Não mostre mais.'],
]
export const MITOS: [string, boolean, string][] = [
  ['95% das compras são inconscientes', false, 'A frase original, de Gerald Zaltman, fala de pensamento, não de compras. Não encontramos a medição por trás do número.'],
  ['A música da loja muda o vinho que você leva', true, 'Num supermercado britânico, com música francesa saíram 40 garrafas francesas e 12 alemãs. A maioria não percebeu.'],
  ['É preciso vender para o cérebro reptiliano', false, 'A ideia dos três cérebros empilhados é rejeitada pela neurociência atual.'],
  ['O melhor vendedor é o mais extrovertido', false, 'Num estudo, quem ficou no meio-termo vendeu mais que os extremos. O efeito foi pequeno.'],
  ['Perder dói mais do que ganhar agrada', true, 'O estudo clássico foi refeito com 4.098 pessoas em 19 países e se confirmou em quase tudo.'],
  ['Existe um botão de compra no cérebro', false, 'Não existe. Existem condições que ajudam ou atrapalham.'],
]
export const DIAS = ['Vá a uma feira. Anote três frases que fizeram alguém parar.', 'Converse com cinco desconhecidos, sem vender nada.', 'Peça um desconto que você acha que vão negar.', 'Venda algo barato a quem você não conhece.', 'Nos primeiros cinco minutos, só pergunte.', 'Diga o preço e fique em silêncio.', 'Ligue para quem disse não e pergunte por quê.']
export const MUDA = [['Como você compra', 'Você percebe quando está escolhendo e quando estão escolhendo por você.'], ['Como você vende', 'Você para de convencer e começa a entender.'], ['Suas finanças', 'Você reconhece o impulso antes de passar o cartão.'], ['Sua casa', 'Você escuta o que está por trás do que a pessoa disse.'], ['Seus resultados', 'Você sabe o que mudar na próxima conversa.']]
export const FAQ = [
  ['Isso é manipulação?', 'Manipular é levar alguém a comprar o que não serve para ela. Aqui você aprende a entender o que a pessoa quer e a dizer não quando o seu produto não resolve.'],
  ['Preciso trabalhar com vendas?', 'Não. Você compra todo dia. Já é metade do assunto.'],
  ['É ciência mesmo?', 'Os estudos estão citados, com os limites de cada um. Onde há dúvida, a gente avisa.'],
  ['O treinamento já está à venda?', 'Ainda não. A lista recebe data, cidade e valor primeiro. Entrar nela é grátis e não obriga a nada.'],
  ['Tenho vergonha de praticar na frente dos outros.', 'Muita gente tem. É melhor errar ali do que na frente do cliente.'],
  ['Vou vender mais?', 'Depende do seu produto, do seu mercado e do quanto você pratica. O que a gente entrega é um jeito melhor de enxergar a venda.'],
]
export const TRAVAS = ['Está caro', 'Vou pensar', 'O cliente some', 'Tenho vergonha de vender']
