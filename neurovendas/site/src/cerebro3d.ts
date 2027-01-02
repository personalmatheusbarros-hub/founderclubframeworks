import { AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, CatmullRomCurve3, FrontSide, Group, Mesh, NormalBlending, PerspectiveCamera, Points, Scene, ShaderMaterial, TubeGeometry, Vector3, WebGLRenderer } from 'three'
import { MALHA } from './cerebro-malha'
import { anima, calmo, sorteio } from './palco'

/** O cérebro de vidro. A forma é uma superfície cortical humana real; as rotas saem do mesencéfalo e vão até
 *  a região de cada via, com coordenadas anatômicas aproximadas (mm: direita, frente, cima). */
export const ALVOS: { p: [number, number, number]; yaw: number }[] = [
  { p: [-10, 12, -7], yaw: 2.0 }, { p: [-38, 18, 0], yaw: 1.75 }, { p: [-7, 48, -10], yaw: 2.35 },
  { p: [-28, -20, -14], yaw: 1.3 }, { p: [-26, 4, 6], yaw: 1.55 }, { p: [-42, 38, 26], yaw: 2.15 },
]
const ORIGEM = [0, -16, -12], E = 1 / 62
const V = (r: number, a: number, s: number) => new Vector3(r * E, (s - 14) * E, -(a + 17) * E)

export function superficie(fino: boolean) {
  const bruto = atob(MALHA), by = new Uint8Array(bruto.length)
  for (let i = 0; i < bruto.length; i++) by[i] = bruto.charCodeAt(i)
  const NV = 10242, NF = 20480
  const xyz = new Int16Array(by.buffer, 0, NV * 6), fa = new Uint16Array(by.buffer, NV * 12, NF * 3), su = new Int8Array(by.buffer, NV * 12 + NF * 6, NV * 2)
  let pos: number[] = [], sul: number[] = [], idx: number[] = []
  for (let i = 0; i < NV * 2; i++) { const v = V(xyz[i * 3] / 200, xyz[i * 3 + 1] / 200, xyz[i * 3 + 2] / 200); pos.push(v.x, v.y, v.z); sul.push(su[i] / 127) }
  for (let h = 0; h < 2; h++) for (let i = 0; i < NF * 3; i++) idx.push(fa[i] + h * NV)
  if (fino) {
    // uma rodada de subdivisão de Loop, para as dobras ficarem lisas
    const n = pos.length / 3, ar = new Map<number, number[]>(), viz: number[][] = Array.from({ length: n }, () => [])
    for (let i = 0; i < idx.length; i += 3) for (let k = 0; k < 3; k++) {
      const a = idx[i + k], b = idx[i + (k + 1) % 3], c = idx[i + (k + 2) % 3], ch = Math.min(a, b) * n + Math.max(a, b), e = ar.get(ch)
      if (e) e.push(c); else { ar.set(ch, [a, b, c]); viz[a].push(b); viz[b].push(a) }
    }
    const np: number[] = new Array(n * 3), ns: number[] = new Array(n), meio = new Map<number, number>()
    for (let i = 0; i < n; i++) {
      const k = viz[i].length, w = k === 3 ? 3 / 16 : 3 / (8 * k)
      for (let d = 0; d < 3; d++) { let s = 0; for (const j of viz[i]) s += pos[j * 3 + d]; np[i * 3 + d] = pos[i * 3 + d] * (1 - k * w) + s * w }
      ns[i] = sul[i]
    }
    for (const [ch, e] of ar) {
      meio.set(ch, np.length / 3)
      const [a, b, c, f = c] = e
      for (let d = 0; d < 3; d++) np.push((pos[a * 3 + d] + pos[b * 3 + d]) * 0.375 + (pos[c * 3 + d] + pos[f * 3 + d]) * 0.125)
      ns.push((sul[a] + sul[b]) / 2)
    }
    const ni: number[] = [], M = (a: number, b: number) => meio.get(Math.min(a, b) * n + Math.max(a, b))!
    for (let i = 0; i < idx.length; i += 3) { const [a, b, c] = [idx[i], idx[i + 1], idx[i + 2]], x = M(a, b), y = M(b, c), z = M(c, a); ni.push(a, x, z, b, y, x, c, z, y, x, y, z) }
    pos = np; sul = ns; idx = ni
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('sulco', new BufferAttribute(new Float32Array(sul), 1))
  g.setIndex(new BufferAttribute(new Uint32Array(idx), 1)); g.computeVertexNormals()
  return g
}

const VIDRO_V = `attribute float sulco;varying vec3 vN,vP,vO;varying float vS;void main(){vS=sulco;vO=position;vec4 m=modelViewMatrix*vec4(position,1.);vP=m.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*m;}`
const VIDRO_F = `precision highp float;uniform vec3 uFoco;uniform float uOnda,uT,uTras;varying vec3 vN,vP,vO;varying float vS;
float caixa(vec3 r,vec3 d,float a,float b){return smoothstep(a,b,dot(r,normalize(d)));}
void main(){vec3 n=normalize(vN)*(uTras>.5?-1.:1.),v=normalize(-vP);float f=pow(1.-clamp(dot(n,v),0.,1.),2.1);vec3 r=reflect(-v,n);
float luz=caixa(r,vec3(-.5,.9,.45),.9,.985)*1.1+caixa(r,vec3(.9,.25,.35),.93,.99)*.7+caixa(r,vec3(-.9,-.3,.5),.95,.995)*.4;
float vale=smoothstep(-.15,.75,vS);
vec3 lima=vec3(.72,1.,.28),mar=vec3(.1,.75,.5),fundo=vec3(.015,.06,.02);
vec3 c=mix(fundo,mix(mar,lima,.5+.5*n.y),f);c+=luz*vec3(.93,1.,.86);c*=1.-vale*.5;
c+=vec3(.05,.13,.02)*(.5+.5*n.y)*(1.-vale);
float d=distance(vO,uFoco);float onda=exp(-pow((d-uOnda)*7.,2.))*smoothstep(3.2,.2,uOnda);float perto=exp(-d*d*5.)*(.75+.25*sin(uT*3.));
c+=lima*(onda*1.5+perto*.85)*(.35+.65*(1.-vale));
float a=.3+.62*f+luz*.7+vale*.22+onda*.5+perto*.25;
if(uTras>.5){gl_FragColor=vec4(c*.5,a*.45);}else gl_FragColor=vec4(c,clamp(a,0.,1.));}`
const FIO_V = `attribute float ao,via,atraso;varying float vA,vV,vD,vF;void main(){vA=ao;vV=via;vD=atraso;vec4 m=modelViewMatrix*vec4(position,1.);vec3 n=normalMatrix*normal;vF=abs(dot(normalize(n),normalize(-m.xyz)));gl_Position=projectionMatrix*m;}`
const FIO_F = `precision highp float;uniform float uVia,uT,uCresce;varying float vA,vV,vD,vF;void main(){float on=1.-step(.5,abs(vV-uVia));float cresce=smoothstep(vA-.06,vA,uCresce);
float p=fract(uT*.42-vA+vD);float pulso=smoothstep(.86,1.,p);float q=fract(uT*.13-vA*.6+vD*3.);float leve=smoothstep(.94,1.,q);
vec3 c=mix(vec3(.16,.5,.12),vec3(.75,1.,.3),on);float a=mix(.13+leve*.5,(.5+pulso*1.7)*cresce+.1,on)*(.4+.6*vF);gl_FragColor=vec4(c*a+vec3(1.)*pulso*on*cresce*.6,a);}`
const PONTO_V = `attribute float via,tam,atraso;uniform float uVia,uT,uPx,uCresce;varying float vA;void main(){float on=1.-step(.5,abs(via-uVia));vec4 m=modelViewMatrix*vec4(position,1.);
float pisca=pow(.5+.5*sin(uT*2.6+atraso*40.),6.);vA=mix(.16+.3*pisca,(.65+.6*pisca)*smoothstep(.75,1.,uCresce),on);gl_PointSize=tam*uPx*(1.+on*1.1)/-m.z;gl_Position=projectionMatrix*m;}`
const PONTO_F = `precision highp float;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;float g=pow(1.-d,2.6);gl_FragColor=vec4(mix(vec3(.5,1.,.2),vec3(1.),pow(1.-d,7.)),g*vA);}`

function junta(gs: BufferGeometry[]) {
  const nomes = ['position', 'normal', 'ao', 'via', 'atraso'], g = new BufferGeometry(), idx: number[] = []
  let base = 0
  for (const x of gs) { for (const i of x.index!.array) idx.push(i + base); base += x.attributes.position.count }
  for (const k of nomes) { const t = gs[0].attributes[k].itemSize, a = new Float32Array(base * t); let o = 0; for (const x of gs) { a.set(x.attributes[k].array as Float32Array, o); o += x.attributes[k].array.length } g.setAttribute(k, new BufferAttribute(a, t)) }
  g.setIndex(idx); return g
}

export function montaCerebro(caixa: HTMLElement, cv: HTMLCanvasElement, botoes: HTMLElement[]) {
  let rd: WebGLRenderer
  try { rd = new WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'high-performance' }) } catch { return null }
  const cena = new Scene(), cam = new PerspectiveCamera(32, 1, 0.1, 30), giro = new Group(), sorte = sorteio(7)
  cena.add(giro)
  const geo = superficie(innerWidth > 700), P = geo.attributes.position, S = geo.attributes.sulco
  const u = { uFoco: { value: V(...ALVOS[0].p) }, uOnda: { value: 9 }, uT: { value: 0 }, uVia: { value: 0 }, uCresce: { value: 1 }, uPx: { value: 1 } }
  const vidro = (tras: boolean) => new ShaderMaterial({ uniforms: { ...u, uTras: { value: tras ? 1 : 0 } }, vertexShader: VIDRO_V, fragmentShader: VIDRO_F, side: tras ? BackSide : FrontSide, transparent: true, depthWrite: false, blending: NormalBlending })
  const camada = (m: Mesh | Points, o: number) => { m.renderOrder = o; m.frustumCulled = false; giro.add(m) }
  camada(new Mesh(geo, vidro(true)), 0)
  // primeiro só a profundidade: assim cada raio atravessa uma camada de vidro, e não dez
  camada(new Mesh(geo, new ShaderMaterial({ vertexShader: VIDRO_V, fragmentShader: 'void main(){gl_FragColor=vec4(0.);}', colorWrite: false, transparent: true })), 2)
  camada(new Mesh(geo, vidro(false)), 3)

  const origem = V(ORIGEM[0], ORIGEM[1], ORIGEM[2]), fios: BufferGeometry[] = [], pp: number[] = [], pv: number[] = [], pt: number[] = [], pa: number[] = []
  const vert = (i: number, k = 0.97) => new Vector3(P.getX(i) * k, P.getY(i) * k, P.getZ(i) * k)
  const fio = (a: Vector3, b: Vector3, raio: number, via: number, de: number, ate: number, torto: number, seg = 22) => {
    const m = [0.33, 0.66].map(t => a.clone().lerp(b, t).add(new Vector3(sorte() - 0.5, sorte() - 0.5, sorte() - 0.5).multiplyScalar(torto * a.distanceTo(b))))
    const c = new CatmullRomCurve3([a, ...m, b]), g = new TubeGeometry(c, seg, raio, 5), n = g.attributes.position.count, ao = new Float32Array(n), at = sorte()
    for (let i = 0; i < n; i++) ao[i] = de + (ate - de) * (Math.floor(i / 6) / seg)
    g.setAttribute('ao', new BufferAttribute(ao, 1)); g.setAttribute('via', new BufferAttribute(new Float32Array(n).fill(via), 1)); g.setAttribute('atraso', new BufferAttribute(new Float32Array(n).fill(via < 0 ? at : Math.round(at * 3) / 3), 1))
    fios.push(g); return c
  }
  const ponto = (v: Vector3, via: number, tam: number) => { pp.push(v.x, v.y, v.z); pv.push(via); pt.push(tam); pa.push(sorte()) }
  ALVOS.forEach((al, i) => {
    for (const lado of [1, -1]) {
      const alvo = V(al.p[0] * lado, al.p[1], al.p[2])
      fio(origem, alvo, lado > 0 ? 0.017 : 0.011, i, 0, 0.5, 0.22, 30); ponto(alvo, i, 0.3)
      // as ramificações vão até a superfície mais próxima da região
      const perto: number[] = []
      for (let t = 0; t < 9000 && perto.length < 20; t++) { const j = Math.floor(sorte() * P.count); if (S.getX(j) < 0.1 && vert(j).distanceTo(alvo) < 0.95 && Math.sign(P.getX(j)) === Math.sign(al.p[0] * lado)) perto.push(j) }
      perto.forEach((j, k) => {
        const fim = vert(j), c = fio(alvo, fim, 0.0075, i, 0.5, 0.85 + sorte() * 0.1, 0.3); ponto(fim, i, 0.11)
        if (k % 2) { const no = c.getPoint(0.6), f2 = vert(perto[(k + 7) % perto.length]); fio(no, f2, 0.005, i, 0.72, 1, 0.3); ponto(f2, i, 0.08) }
      })
    }
  })
  ponto(origem, -1, 0.22)
  for (let k = 0; k < 190; k++) { const a = vert(Math.floor(sorte() * P.count), 0.95), b = k % 3 ? vert(Math.floor(sorte() * P.count), 0.95) : origem; if (a.distanceTo(b) < 1.5) { fio(a, b, 0.004, -1, 0, 1, 0.2, 16); ponto(a, -1, 0.07) } }
  const aditivo = { transparent: true, depthWrite: false, depthTest: false, blending: AdditiveBlending }
  camada(new Mesh(junta(fios), new ShaderMaterial({ uniforms: u, vertexShader: FIO_V, fragmentShader: FIO_F, ...aditivo })), 4)
  const pg = new BufferGeometry()
  for (const [k, a, t] of [['position', pp, 3], ['via', pv, 1], ['tam', pt, 1], ['atraso', pa, 1]] as const) pg.setAttribute(k, new BufferAttribute(new Float32Array(a), t))
  camada(new Points(pg, new ShaderMaterial({ uniforms: u, vertexShader: PONTO_V, fragmentShader: PONTO_F, ...aditivo })), 5)

  let yaw = Math.PI / 2, alvoYaw: number | null = null, pitch = 0.06, vel = 0, arrasta = false, px = 0, py = 0, desde = 0, segura = false, foi = false, W = 0, H = 0
  const quieto = calmo(), tmp = new Vector3()
  const laco = anima(caixa, (t, dt) => {
    const w = cv.clientWidth, h = cv.clientHeight
    if (w !== W || h !== H) { W = w; H = h; rd.setPixelRatio(Math.min(devicePixelRatio, innerWidth > 700 ? 1.6 : 2)); rd.setSize(w, h, false); cam.aspect = w / h; cam.position.z = Math.max(4.7, 5.1 / Math.min(cam.aspect, 1.3) + 0.3); cam.updateProjectionMatrix(); u.uPx.value = h * rd.getPixelRatio() * 0.9 }
    u.uT.value = t; u.uCresce.value = quieto ? 1 : Math.min(1.05, u.uCresce.value + dt * 0.75); u.uOnda.value = quieto ? 9 : u.uOnda.value + dt * 1.5
    if (alvoYaw !== null) { const d = Math.atan2(Math.sin(alvoYaw - yaw), Math.cos(alvoYaw - yaw)); yaw += quieto ? d : d * Math.min(1, dt * 3.4); pitch += (0.06 - pitch) * 0.05; if (Math.abs(d) < 0.01 && t - desde > 4) alvoYaw = null }
    else if (!arrasta) { vel *= 0.95; yaw += vel + (quieto || segura ? 0 : dt * 0.22) }
    giro.rotation.set(pitch, yaw, 0, 'XYZ'); giro.position.x = cam.aspect > 1.3 ? -0.3 : 0; giro.position.y = quieto ? 0 : Math.sin(t * 0.8) * 0.02
    rd.render(cena, cam)
    botoes.forEach((b, i) => {
      if (!b) return
      tmp.copy(V(...ALVOS[i].p)).applyMatrix4(giro.matrixWorld); const z = tmp.z; tmp.project(cam)
      b.style.transform = `translate(${((tmp.x + 1) / 2) * w}px,${((1 - tmp.y) / 2) * h}px) translate(-50%,-50%)`; b.style.opacity = String(Math.max(0.45, Math.min(1, 0.8 + z * 0.5)))
    })
  })
  const desce = (e: PointerEvent) => { arrasta = true; alvoYaw = null; px = e.clientX; py = e.clientY; foi = false; cv.setPointerCapture(e.pointerId) }
  const move = (e: PointerEvent) => { if (!arrasta) return; const dx = e.clientX - px; vel = dx * 0.006; yaw += vel; pitch = Math.max(-0.7, Math.min(0.9, pitch + (e.clientY - py) * 0.004)); px = e.clientX; py = e.clientY; foi = true; laco.pede() }
  const sobe = () => { arrasta = false }
  cv.addEventListener('pointerdown', desce); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', sobe); cv.addEventListener('pointercancel', sobe)
  return {
    escolhe(i: number) { u.uVia.value = i; u.uFoco.value.copy(V(...ALVOS[i].p)); u.uCresce.value = 0; u.uOnda.value = 0; alvoYaw = ALVOS[i].yaw; desde = u.uT.value; laco.pede() },
    segura(v: boolean) { segura = v }, mexeu: () => foi,
    fim() { laco.fim(); rd.dispose(); geo.dispose() },
  }
}
