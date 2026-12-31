import { useEffect, useRef } from 'react'
import { FRAG } from './luz.frag'

/** As faixas de luz do fundo. Cada seção com data-g diz a força da luz enquanto está na tela. */
export function Luz() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current!
    const gl = cv.getContext('webgl', { antialias: false, alpha: false })
    if (!gl) return
    const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches
    const mk = (t: number, s: string) => { const o = gl.createShader(t)!; gl.shaderSource(o, s); gl.compileShader(o); return o }
    const pr = gl.createProgram()!
    gl.attachShader(pr, mk(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'))
    gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(pr)
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return
    gl.useProgram(pr)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const l = gl.getAttribLocation(pr, 'a')
    gl.enableVertexAttribArray(l)
    gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0)
    const [ur, ut, ug, us] = ['r', 't', 'g', 's'].map(n => gl.getUniformLocation(pr, n))
    let alvo = 1, forca = 1, rola = 0, sv = 0, ult = 0, raf = 0
    const mede = () => {
      const h = innerHeight
      for (const s of document.querySelectorAll<HTMLElement>('[data-g]')) {
        const r = s.getBoundingClientRect()
        if (r.top < h * 0.55 && r.bottom > h * 0.55) { alvo = Number(s.dataset.g); break }
      }
      rola = scrollY / h
      if (calmo) raf = requestAnimationFrame(pinta)
    }
    const pinta = (ms: number) => {
      if (!calmo) raf = requestAnimationFrame(pinta)
      if (!calmo && (document.hidden || ms - ult < 30)) return
      // sem luz na tela, não gasta a placa de vídeo
      if (!calmo && alvo === 0 && forca < 0.005 && ult) return
      ult = ms
      const k = Math.min(devicePixelRatio || 1, 1.5) * 0.8
      const W = Math.round(cv.clientWidth * k), H = Math.round(cv.clientHeight * k)
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; gl.viewport(0, 0, W, H) }
      if (calmo) { forca = alvo; sv = rola } else { forca += (alvo - forca) * 0.07; sv += (rola - sv) * 0.08 }
      gl.uniform2f(ur, W, H)
      gl.uniform1f(ut, calmo ? 8 : ms / 1000 + 8)
      gl.uniform1f(ug, forca)
      gl.uniform1f(us, Math.sin(sv * 0.25) * 2)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    addEventListener('scroll', mede, { passive: true })
    addEventListener('resize', mede)
    mede()
    if (!calmo) raf = requestAnimationFrame(pinta)
    return () => { removeEventListener('scroll', mede); removeEventListener('resize', mede); cancelAnimationFrame(raf) }
  }, [])
  return <canvas ref={ref} className="luz" aria-hidden="true" />
}
