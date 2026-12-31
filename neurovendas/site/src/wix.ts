// O formulário "Lista do treinamento" vive no Wix Forms deste site. Os dois ids são públicos (não são senha).
const CLIENTE = '4bd6f80b-7aad-4074-a868-368e917c943c'
const FORMULARIO = '0d046201-8696-4096-82f9-2ab7100056f7'
const API = 'https://www.wixapis.com'

async function post(caminho: string, corpo: unknown, token?: string) {
  const r = await fetch(API + caminho, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: token } : {}) }, body: JSON.stringify(corpo) })
  if (!r.ok) throw new Error(`Wix respondeu ${r.status}`)
  return r.json()
}

/** Envia o contato como visitante. O Wix guarda, cria o contato e avisa o dono do site por e-mail. */
export async function enviaContato(c: { nome: string; whatsapp: string; trava: string }) {
  const { access_token } = await post('/oauth2/token', { clientId: CLIENTE, grantType: 'anonymous' })
  await post('/form-submission-service/v4/submissions', { submission: { formId: FORMULARIO, submissions: { ...c, aceite: true } } }, access_token)
}
