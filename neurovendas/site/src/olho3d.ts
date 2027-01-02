import { AdditiveBlending, BufferAttribute, BufferGeometry, Group, PerspectiveCamera, Points, Scene, ShaderMaterial, Vector2, WebGLRenderer } from 'three'
import { anima, calmo, sorteio } from './palco'

/** O olho feito de partículas. Parte do efeito "Storm" que o cliente mandou: a mesma luz somada, o mesmo
 *  vaivém de cada ponto e o mesmo empurrão do cursor, com as partículas reunidas em íris, globo e pálpebra. */
const VS = `attribute float r0,ang,tipo,ruido,tam;uniform float uT,uPx,uPupila,uAbre,uForca;uniform vec2 uCursor,uOlhar;varying vec3 vC;varying float vA;
float palp(float x){float k=clamp(1.-pow(abs(x)/2.75,2.),0.,1.);return 1.36*pow(k,.72);}
void main(){vec3 p;float a=ang,al=1.;float w=sin(uT*1.4+ruido*6.283);
if(tipo<.5){float r=mix(uPupila,1.16,r0)+w*.02;a+=uT*.03*(ruido-.5)+sin(r*9.+ruido*4.)*.05;p=vec3(cos(a)*r,sin(a)*r,0.);
 float fib=.5+.5*sin(ang*46.+sin(ang*7.)*3.);float borda=smoothstep(1.,.86,r0);float anel=smoothstep(.16,0.,r0);
 vC=mix(mix(vec3(.05,.42,.16),vec3(.5,1.,.12),fib),vec3(1.,.86,.36),anel*.8)*(.5+borda*.75);al=.35+.65*fib*borda+anel*.5;p.xy+=uOlhar*.62;}
else if(tipo<1.5){float r=1.16+r0*1.7;p=vec3(cos(a)*r,sin(a)*r,0.);vC=mix(vec3(.3,.6,.36),vec3(.85,1.,.8),ruido*ruido);al=.2*(1.-r0*.7);p.xy+=uOlhar*.62*(1.-r0);}
else{float x=(r0*2.-1.)*2.75;float s=ruido>.42?1.:-1.;float y=palp(x)*(s>0.?uAbre:mix(1.,uAbre,.25))*s;float e=fract(ruido*17.3);p=vec3(x,y+s*e*e*(s>0.?1.15:.55)+w*.012,0.);vC=mix(vec3(.72,1.,.3),vec3(.1,.5,.16),e);al=(1.-e)*.95;}
if(tipo<1.5){float y=palp(p.x);float c=y*uAbre,b=y*mix(1.,uAbre,.25);al*=smoothstep(0.,.07,c-p.y)*smoothstep(0.,.07,p.y+b)*step(abs(p.x),2.75);}
p.z=sqrt(max(0.,9.-dot(p.xy,p.xy)))*.55-1.2;
vec2 d=p.xy-uCursor;float q=smoothstep(.75,0.,length(d))*uForca;p.xy+=normalize(d+.0001)*q*.42;p.z+=q*.5;
vA=al;vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=tam*uPx/-m.z;gl_Position=projectionMatrix*m;}`
const FS = `precision highp float;varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;float s=pow(1.-d*2.,2.6);gl_FragColor=vec4(vC*1.25,s*vA);}`

export function montaOlho(cv: HTMLCanvasElement) {
  let rd: WebGLRenderer
  try { rd = new WebGLRenderer({ canvas: cv, alpha: true, antialias: false }) } catch { return null }
  const s = sorteio(3), n = innerWidth > 700 ? 42000 : 24000, pega = (f: (i: number) => number) => new BufferAttribute(Float32Array.from({ length: n }, (_, i) => f(i)), 1)
  const tipo = (i: number) => (i < n * 0.6 ? 0 : i < n * 0.78 ? 1 : 2), g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3))
  g.setAttribute('tipo', pega(tipo)); g.setAttribute('r0', pega(i => (tipo(i) ? s() : Math.pow(s(), 0.85)))); g.setAttribute('ang', pega(() => s() * 6.2832)); g.setAttribute('ruido', pega(() => s())); g.setAttribute('tam', pega(() => 0.022 + s() * 0.036))
  const u = { uT: { value: 0 }, uPx: { value: 1 }, uPupila: { value: 0.44 }, uAbre: { value: 1 }, uForca: { value: 0 }, uCursor: { value: new Vector2(9, 9) }, uOlhar: { value: new Vector2() } }
  const pts = new Points(g, new ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: FS, transparent: true, depthTest: false, depthWrite: false, blending: AdditiveBlending })); pts.frustumCulled = false
  const gr = new Group(), cena = new Scene(), cam = new PerspectiveCamera(36, 1, 0.1, 30); gr.add(pts); cena.add(gr)
  let W = 0, H = 0, mx = 0, my = 0, dentro = 0, pupila = 0.44, pisca = 9, prox = 4
  const quieto = calmo()
  const laco = anima(cv, (t, dt) => {
    const w = cv.clientWidth, h = cv.clientHeight
    if (w !== W || h !== H) { W = w; H = h; rd.setPixelRatio(Math.min(devicePixelRatio, 1.6)); rd.setSize(w, h, false); cam.aspect = w / h; cam.position.z = Math.max(5.2, 8.7 / cam.aspect); cam.updateProjectionMatrix(); u.uPx.value = h * rd.getPixelRatio() * 1.55 }
    if (!quieto) { pisca += dt; if (t > prox) { pisca = 0; prox = t + 4 + s() * 4 } }
    u.uT.value = t; u.uAbre.value = pisca < 0.34 ? Math.abs(pisca / 0.17 - 1) : 1
    u.uPupila.value += (pupila + (quieto ? 0 : Math.sin(t * 1.1) * 0.02) - u.uPupila.value) * (quieto ? 1 : 0.07)
    u.uOlhar.value.x += (mx - u.uOlhar.value.x) * 0.09; u.uOlhar.value.y += (my * 0.5 - u.uOlhar.value.y) * 0.09
    u.uForca.value += (dentro - u.uForca.value) * 0.08
    gr.rotation.set(-my * 0.12, mx * 0.2, 0); rd.render(cena, cam)
  })
  const olha = (e: PointerEvent) => {
    const r = cv.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return
    mx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1)); my = Math.max(-1, Math.min(1, 1 - ((e.clientY - r.top) / r.height) * 2))
    dentro = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom ? 1 : 0
    const a = Math.tan((cam.fov * Math.PI) / 360) * (cam.position.z - 0.4); u.uCursor.value.set((((e.clientX - r.left) / r.width) * 2 - 1) * a * cam.aspect, (1 - ((e.clientY - r.top) / r.height) * 2) * a)
  }
  addEventListener('pointermove', olha, { passive: true })
  return { foca(p: number) { pupila = p; if (!quieto) pisca = 0; laco.pede() }, fim() { removeEventListener('pointermove', olha); laco.fim(); rd.dispose(); g.dispose() } }
}
