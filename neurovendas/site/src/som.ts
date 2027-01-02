/** Sons curtos feitos na hora. O navegador só deixa tocar depois do primeiro clique ou toque na página. */
let ctx: AudioContext | null = null, ligado = true
const acorda = () => { ctx ??= new AudioContext(); void ctx.resume() }
if (typeof window !== 'undefined') { addEventListener('pointerdown', acorda, { once: true }); addEventListener('keydown', acorda, { once: true }) }
export const ligaSom = (v: boolean) => { ligado = v }
const NOTAS = [293.66, 349.23, 392, 440, 523.25, 587.33]
export function toca(i: number, forte = false) {
  if (!ligado || !ctx || ctx.state !== 'running') return
  const t = ctx.currentTime, f = NOTAS[i % 6], g = ctx.createGain(), dura = forte ? 1.3 : 0.4
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(forte ? 0.11 : 0.05, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dura); g.connect(ctx.destination)
  for (const [m, v] of forte ? [[0.5, 0.8], [1, 0.6], [1.5, 0.3], [2, 0.2]] : [[1, 1], [2.01, 0.25]]) {
    const o = ctx.createOscillator(), a = ctx.createGain(); o.type = 'sine'; o.frequency.value = f * m; a.gain.value = v; o.connect(a).connect(g); o.start(t); o.stop(t + dura)
  }
}
