// Entrega a página pronta (feita em ../site) como a página inicial do site no Wix.
import pagina from '../pagina.html?raw'

export const GET = () =>
  new Response(pagina, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' } })
