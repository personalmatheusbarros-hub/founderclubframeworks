import { AdditiveBlending, BufferAttribute, BufferGeometry, Group, Mesh, PerspectiveCamera, Points, Scene, ShaderMaterial, Vector3, WebGLRenderer } from 'three'
import { superficie } from './cerebro3d'
import { anima, calmo, sorteio } from './palco'

/** Fundo do fim da página: uma mata de neurônios, com sinais correndo pelos ramos, e um cérebro azul com uma onda de luz. */
const RUIDO = `float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ru(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`
const NEU_V = `attribute float ao,fase,miel;varying vec3 vN,vP,vW;varying float vA,vF,vM;void main(){vA=ao;vF=fase;vM=miel;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 m=viewMatrix*w;vP=m.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*m;}`
const NEU_F = `precision highp float;uniform float uT;uniform vec3 uMouse;varying vec3 vN,vP,vW;varying float vA,vF,vM;${RUIDO}
void main(){float corpo=smoothstep(.9,.0,vA);vec3 q=vW*mix(9.,15.,corpo);float r0=ru(q)+.5*ru(q*2.3);vec3 g=vec3(ru(q+vec3(.35,0,0))+.5*ru((q+vec3(.35,0,0))*2.3),ru(q+vec3(0,.35,0))+.5*ru((q+vec3(0,.35,0))*2.3),ru(q+vec3(0,0,.35))+.5*ru((q+vec3(0,0,.35))*2.3))-r0;
vec3 n=normalize(normalize(vN)-g*(1.15-.8*vM)),v=normalize(-vP);

vec3 L=normalize(vec3(.55,.8,.25));float d=max(dot(n,L),0.),b=pow(1.-max(dot(n,v),0.),2.4);
vec3 base=mix(vec3(.38,.27,.29),vec3(.62,.44,.3),corpo*.8);base=mix(base,vec3(.55,.42,.5),vM);
vec3 c=base*(.09+d*.85)*(.6+.5*r0);
c+=vec3(1.,.72,.5)*b*.5*(.35+max(n.y,0.));c+=pow(max(dot(reflect(-L,n),v),0.),24.)*(.16+.4*vM)*vec3(1.,.9,.8);
c+=vec3(1.,.5,.1)*corpo*max(-n.y*.7+.25,0.)*(.75+.35*sin(uT*1.1+vF*20.));
float s=fract(uT*.16-vA*.11+vF);float pul=pow(smoothstep(.93,.98,s)*smoothstep(1.,.98,s),1.3)*(.35+.65*b+.3*d);
c+=mix(vec3(1.,.55,.15),vec3(.35,.75,1.),step(.5,fract(vF*7.)))*pul*2.3;
float m=distance(vW.xy,uMouse.xy);c+=vec3(.75,1.,.35)*exp(-m*m*1.1)*.22*(.3+b*2.);
float nev=smoothstep(8.,22.,-vP.z);c=mix(c,vec3(.085,.05,.045),nev);
gl_FragColor=vec4(pow(c,vec3(.86)),1.);}`
const CER_V = `attribute float sulco;varying vec3 vN,vP,vO;varying float vS;void main(){vS=sulco;vO=position;vec4 m=modelViewMatrix*vec4(position,1.);vP=m.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*m;}`
const CER_F = `precision highp float;uniform float uT;varying vec3 vN,vP,vO;varying float vS;${RUIDO}
void main(){vec3 n=normalize(vN),v=normalize(-vP);float b=pow(1.-max(dot(n,v),0.),2.2),vale=smoothstep(-.3,.8,vS);
vec3 c=vec3(.035,.12,.3)*(.25+.9*max(dot(n,normalize(vec3(-.4,.8,.5))),0.))*(1.-vale*.72);c+=vec3(.2,.55,1.)*b*.85;
float onda=mod(uT*.42,4.4)-2.2;float d=vO.z+.35*sin(vO.y*2.2)+(ru(vO*3.2)-.5)*.5-onda;
float l=exp(-d*d*16.)*(1.-vale*.85);c+=vec3(1.,.55,.2)*l*1.05+vec3(1.,.8,.55)*pow(l,4.)*.35;
gl_FragColor=vec4(c,1.);}`

export function montaRedes(cv: HTMLCanvasElement) {
  let rd: WebGLRenderer
  try { rd = new WebGLRenderer({ canvas: cv, alpha: true, antialias: true }) } catch { return () => {} }
  const cena = new Scene(), cam = new PerspectiveCamera(40, 1, 0.1, 60), sorte = sorteio(33), largo = innerWidth > 700
  const pos: number[] = [], nor: number[] = [], ao: number[] = [], fas: number[] = [], mie: number[] = [], idx: number[] = []
  const acaso = () => new Vector3(sorte() - 0.5, sorte() - 0.5, sorte() - 0.5)
  const tubo = (ps: Vector3[], rs: number[], aos: number[], fase: number, miel: number, lados: number) => {
    const base = pos.length / 3; let u = new Vector3(0.3, 1, 0.2)
    ps.forEach((p, i) => {
      const t = ps[Math.min(i + 1, ps.length - 1)].clone().sub(ps[Math.max(i - 1, 0)]).normalize(), s = new Vector3().crossVectors(t, u)
      if (s.lengthSq() < 1e-4) s.set(1, 0, 0); s.normalize(); u = new Vector3().crossVectors(s, t)
      for (let k = 0; k < lados; k++) { const a = (k / lados) * Math.PI * 2, n = s.clone().multiplyScalar(Math.cos(a)).addScaledVector(u, Math.sin(a)); pos.push(p.x + n.x * rs[i], p.y + n.y * rs[i], p.z + n.z * rs[i]); nor.push(n.x, n.y, n.z); ao.push(aos[i]); fas.push(fase); mie.push(miel) }
      if (i) for (let k = 0; k < lados; k++) { const a = base + (i - 1) * lados + k, b = base + (i - 1) * lados + ((k + 1) % lados); idx.push(a, b, a + lados, b, b + lados, a + lados) }
    })
  }
  const ramo = (p: Vector3, dir: Vector3, r: number, comp: number, nivel: number, a0: number, fase: number, perto: boolean, e: number) => {
    const S = perto ? 16 : 8, ps = [p.clone()], rs = [r * (nivel ? 1 : 1.5)], as = [a0], d = dir.clone(), passo = comp / S
    for (let i = 1; i <= S; i++) {
      d.addScaledVector(acaso(), 0.55).normalize(); const q = ps[i - 1].clone().addScaledVector(d, passo), t = i / S, raio = r * (1 - 0.6 * t) * (1 + (sorte() - 0.5) * 0.22)
      ps.push(q); rs.push(i === S && nivel > 2 ? 0.002 : raio); as.push(a0 + comp * t / e)
      // espinhas dendríticas
      if (perto && sorte() < 0.75) { const f = acaso().cross(d).normalize(), h = raio * 1.1 + 0.05 * e * (0.5 + sorte()); tubo([q, q.clone().addScaledVector(f, h), q.clone().addScaledVector(f, h * 1.25)], [raio * 0.32, raio * 0.2, raio * 0.42], [as[i], as[i], as[i]], fase, 0, 4) }
      if (nivel < 3 && i > S * 0.3 && i < S && sorte() < (perto ? 0.17 : 0.3)) ramo(q, d.clone().addScaledVector(acaso(), 1.7).normalize(), raio * 0.68, comp * (0.5 + sorte() * 0.25), nivel + 1, as[i], fase, perto, e)
    }
    tubo(ps, rs, as, fase, 0, perto ? 8 : 5)
    if (nivel < 3) for (let k = 0; k < 2; k++) ramo(ps[S], d.clone().addScaledVector(acaso(), 1.25).normalize(), r * 0.4, comp * 0.6, nivel + 1, as[S], fase, perto, e)
  }
  const neuronio = (c: Vector3, e: number, perto: boolean) => {
    const fase = sorte(), nd = perto ? 7 : 5, dirs: Vector3[] = [], R = 0.42 * e
    for (let t = 0; dirs.length < nd && t < 200; t++) { const d = acaso().normalize(); d.z *= 0.55; d.normalize(); if (dirs.every(x => x.dot(d) < 0.55)) dirs.push(d) }
    // corpo: esfera puxada na direção de cada ramo
    const A = perto ? 48 : 20, B = perto ? 32 : 14, base = pos.length / 3, raio = (d: Vector3) => R * (1 + dirs.reduce((s, x) => s + 0.75 * Math.pow(Math.max(0, d.dot(x)), 14), 0))
    const pt = (a: number, b: number) => { const d = new Vector3(Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)); return d.multiplyScalar(raio(d)) }
    for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const a = (i / A) * Math.PI * 2, b = 0.001 + (j / B) * (Math.PI - 0.002), p = pt(a, b), n = pt(a, b + 0.02).sub(p).cross(pt(a + 0.02, b).sub(p)).normalize(); if (n.dot(p) < 0) n.negate(); pos.push(p.x + c.x, p.y + c.y, p.z + c.z); nor.push(n.x, n.y, n.z); ao.push(0); fas.push(fase); mie.push(0) }
    for (let j = 0; j < B; j++) for (let i = 0; i < A; i++) { const a = base + j * (A + 1) + i; idx.push(a, a + 1, a + A + 1, a + 1, a + A + 2, a + A + 1) }
    dirs.forEach((d, i) => {
      const ini = c.clone().addScaledVector(d, R * 1.25)
      if (i) return ramo(ini, d, 0.1 * e, (1.5 + sorte()) * e, 0, 0.3, fase, perto, e)
      // axônio, com a capa em gomos
      const S = perto ? 90 : 36, ps = [ini], rs = [0.12 * e], as = [0.3], dd = d.clone().add(new Vector3(0, -0.5, 0)).normalize()
      for (let k = 1; k <= S; k++) { if (k % 6 === 0) dd.addScaledVector(acaso(), 0.5).normalize(); ps.push(ps[k - 1].clone().addScaledVector(dd, (4.6 * e) / S)); rs.push(e * 0.1 * (0.5 + 0.6 * Math.pow(Math.abs(Math.sin((k / (perto ? 10 : 6)) * Math.PI)), 0.35))); as.push(0.3 + 4.6 * k / S) }
      tubo(ps, rs, as, fase, 1, perto ? 10 : 5)
    })
  }
  if (!largo) { neuronio(new Vector3(-1.5, 1.6, -0.9), 0.75, true); neuronio(new Vector3(1.5, 4.1, -1.2), 0.7, true); neuronio(new Vector3(0.9, -4, 0), 0.8, false) }
  if (largo) { neuronio(new Vector3(-4.1, 1.5, 0.2), 1.25, true); neuronio(new Vector3(4.5, 2.6, -0.8), 1.1, true); neuronio(new Vector3(-1.2, -3.4, 0), 1, true); neuronio(new Vector3(1.2, -0.9, -2), 1, true); neuronio(new Vector3(5.6, -3.2, 0.3), 1, true) }
  for (let k = 0, n = largo ? 30 : 16; k < n; k++) neuronio(new Vector3((sorte() - 0.5) * 24, (sorte() - 0.5) * 15, -3 - sorte() * 9), 0.7 + sorte() * 0.45, false)

  const g = new BufferGeometry()
  for (const [k, a, t] of [['position', pos, 3], ['normal', nor, 3], ['ao', ao, 1], ['fase', fas, 1], ['miel', mie, 1]] as const) g.setAttribute(k, new BufferAttribute(new Float32Array(a), t))
  g.setIndex(new BufferAttribute(new Uint32Array(idx), 1))
  const u = { uT: { value: 0 }, uMouse: { value: new Vector3(99, 99, 0) }, uPx: { value: 1 } }
  const mata = new Group(), rede = new Mesh(g, new ShaderMaterial({ uniforms: u, vertexShader: NEU_V, fragmentShader: NEU_F })); rede.frustumCulled = false; mata.add(rede); cena.add(mata)
  const geo = superficie(largo), cerebro = new Mesh(geo, new ShaderMaterial({ uniforms: u, vertexShader: CER_V, fragmentShader: CER_F })); cena.add(cerebro)
  // poeira no ar
  const pp = new Float32Array(260 * 3).map((_, i) => (sorte() - 0.5) * [22, 13, 12][i % 3]), pg = new BufferGeometry(); pg.setAttribute('position', new BufferAttribute(pp, 3))
  cena.add(new Points(pg, new ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: AdditiveBlending, vertexShader: `uniform float uT,uPx;varying float vA;void main(){vec3 p=position;p.y+=sin(uT*.2+p.x*3.)*.4;p.x+=cos(uT*.15+p.y*2.)*.3;vec4 m=modelViewMatrix*vec4(p,1.);vA=.25+.3*sin(uT+position.x*9.);gl_PointSize=.07*uPx/-m.z;gl_Position=projectionMatrix*m;}`, fragmentShader: `precision mediump float;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;float a=pow(max(0.,1.-d),2.)*vA;gl_FragColor=vec4(vec3(1.,.75,.5),a);}` })))

  const quieto = calmo(), caixa = cv.parentElement!; let W = 0, H = 0, mx = 0, my = 0, sx = 0, sy = 0
  const laco = anima(cv, t => {
    const w = cv.clientWidth, h = cv.clientHeight
    if (w !== W || h !== H) { W = w; H = h; const dpr = Math.min(devicePixelRatio, largo ? 1.35 : 1.5); rd.setPixelRatio(dpr); rd.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); u.uPx.value = h * dpr }
    sx += (mx - sx) * 0.05; sy += (my - sy) * 0.05; u.uT.value = t
    cam.position.set(sx * 0.7 + Math.sin(t * 0.11) * 0.35, sy * 0.4, 13.5); cam.lookAt(0, 0, 0)
    const alto = 9.8, lado = alto * cam.aspect, e = Math.min(1.25, lado / 3.5)
    // o cérebro fica no espaço livre do alto da seção
    cerebro.scale.setScalar(e); cerebro.position.set(0, alto / 2 - (parseFloat(getComputedStyle(caixa).getPropertyValue('--vao')) || 400) * 0.56 * (alto / h), 0.6); cerebro.rotation.set(0.1, 1.9 + (quieto ? 0 : t * 0.16), 0)
    mata.rotation.y = Math.sin(t * 0.07) * 0.05
    rd.render(cena, cam)
  }, 40)
  const move = (ev: PointerEvent) => { const r = cv.getBoundingClientRect(); mx = ((ev.clientX - r.left) / r.width) * 2 - 1; my = 1 - ((ev.clientY - r.top) / r.height) * 2; u.uMouse.value.set(mx * 4.9 * cam.aspect, my * 4.9, 0) }
  caixa.addEventListener('pointermove', move)
  return () => { caixa.removeEventListener('pointermove', move); laco.fim(); rd.dispose(); g.dispose(); geo.dispose() }
}
