/** 키 소리. 기본 꺼짐, 켜기를 누를 때만 AudioContext 를 만든다. 시안 v7 c.html 의 SND 그대로. */

export interface Sound {
  on: boolean
  init(): boolean
  play(fn: (s: Sound) => void): void
  down(i?: number): void
  up(): void
  type(): void
  clunk(on: boolean): void
  close(): void
}

export function createSound(): Sound {
  let ctx: AudioContext | null = null
  let nb: AudioBuffer | null = null

  const tone = (type: OscillatorType, f0: number, f1: number, dur: number, vol: number, t0 = 0) => {
    const c = ctx!
    const t = c.currentTime + t0
    const o = c.createOscillator()
    const g = c.createGain()
    o.type = type
    o.frequency.setValueAtTime(f0, t)
    o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.85)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(vol, t + 0.003)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    o.connect(g)
    g.connect(c.destination)
    o.start(t)
    o.stop(t + dur + 0.01)
  }
  const snap = (freq: number, q: number, dur: number, vol: number, type: BiquadFilterType = 'bandpass', t0 = 0) => {
    const c = ctx!
    const t = c.currentTime + t0
    const s = c.createBufferSource()
    const f = c.createBiquadFilter()
    const g = c.createGain()
    s.buffer = nb
    f.type = type
    f.frequency.value = freq
    f.Q.value = q
    g.gain.setValueAtTime(vol, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    s.connect(f)
    f.connect(g)
    g.connect(c.destination)
    s.start(t)
    s.stop(t + dur + 0.01)
  }

  const snd: Sound = {
    on: false,
    init() {
      if (!ctx) {
        const A = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        if (!A) return false
        ctx = new A()
        const n = (ctx.sampleRate * 0.1) | 0
        const b = ctx.createBuffer(1, n, ctx.sampleRate)
        const d = b.getChannelData(0)
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1
        nb = b
      }
      if (ctx.state === 'suspended') void ctx.resume()
      return true
    },
    play(fn) {
      if (snd.on && ctx) {
        try {
          fn(snd)
        } catch {
          /* 소리는 없어도 화면은 그대로 */
        }
      }
    },
    down(i = 0) {
      const j = 0.97 + Math.random() * 0.06
      tone('triangle', (170 - i * 3.5) * j, 58 * j, 0.056, 0.2)
      snap(1850 * j, 2, 0.016, 0.14)
    },
    up() {
      const j = 0.97 + Math.random() * 0.06
      tone('sine', 250 * j, 115 * j, 0.028, 0.06)
      snap(2650 * j, 2.6, 0.01, 0.05)
    },
    type() {
      const j = 0.94 + Math.random() * 0.12
      tone('triangle', 150 * j, 70 * j, 0.04, 0.07)
      snap(2200 * j, 2, 0.012, 0.07)
    },
    clunk(on) {
      tone('triangle', on ? 150 : 128, on ? 52 : 44, 0.065, 0.24)
      tone('sine', on ? 940 : 680, on ? 520 : 380, 0.03, 0.06, 0.018)
      snap(on ? 2300 : 1750, 1.8, 0.016, 0.14, 'bandpass', 0.018)
    },
    close() {
      snd.on = false
      void ctx?.close()
      ctx = null
      nb = null
    },
  }
  return snd
}
