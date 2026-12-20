// Petits bruitages synthétisés (aucun fichier audio nécessaire)
let ctx: AudioContext | null = null
let muted = (() => {
  try {
    return localStorage.getItem('ms-muted') === '1'
  } catch {
    return false
  }
})()

function ac() {
  if (!ctx) {
    const A = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!A) return null
    ctx = new A()
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function tone(freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.15, slide = 0, delay = 0) {
  if (muted) return
  const a = ac()
  if (!a) return
  const t0 = a.currentTime + delay
  const o = a.createOscillator()
  const g = a.createGain()
  o.type = type
  o.frequency.setValueAtTime(freq, t0)
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur)
  g.gain.setValueAtTime(vol, t0)
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur)
  o.connect(g).connect(a.destination)
  o.start(t0)
  o.stop(t0 + dur + 0.02)
}

function noise(dur: number, vol = 0.2) {
  if (muted) return
  const a = ac()
  if (!a) return
  const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length)
  const s = a.createBufferSource()
  const g = a.createGain()
  g.gain.value = vol
  s.buffer = buf
  s.connect(g).connect(a.destination)
  s.start()
}

export const Sfx = {
  isMuted: () => muted,
  toggle() {
    muted = !muted
    try {
      localStorage.setItem('ms-muted', muted ? '1' : '0')
    } catch {
      /* pas de stockage */
    }
    return muted
  },
  unlock: () => ac(),
  click: () => tone(660, 0.06, 'triangle', 0.1),
  blip: () => tone(520 + Math.random() * 80, 0.04, 'square', 0.03),
  jump: () => tone(300, 0.18, 'triangle', 0.12, 300),
  pickup: () => {
    tone(880, 0.08, 'triangle', 0.12)
    tone(1320, 0.12, 'triangle', 0.12, 0, 0.07)
  },
  hit: () => {
    noise(0.15, 0.25)
    tone(160, 0.25, 'sawtooth', 0.12, -100)
  },
  hammer: () => {
    noise(0.05, 0.3)
    tone(220, 0.08, 'square', 0.1, -80)
  },
  whistle: () => tone(2200, 0.35, 'sine', 0.12, 200),
  wrong: () => tone(200, 0.3, 'sawtooth', 0.1, -60),
  success: () => {
    ;[523, 659, 784, 1046].forEach((f, i) => tone(f, 0.25, 'triangle', 0.12, 0, i * 0.1))
  },
  fanfare: () => {
    ;[392, 523, 659, 784, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'triangle', 0.13, 0, i * 0.14))
  },
  swoosh: () => noise(0.25, 0.08),
  /** cor des Alpes : quelques notes longues et graves */
  alphorn: () => {
    ;[
      [174.6, 0, 1.1],
      [233.1, 1.0, 0.9],
      [261.6, 1.8, 0.8],
      [349.2, 2.5, 1.6],
      [311.1, 4.0, 0.7],
      [261.6, 4.6, 1.8],
    ].forEach(([f, d, l]) => {
      tone(f, l, 'sawtooth', 0.05, 0, d)
      tone(f, l, 'sine', 0.12, 0, d)
      tone(f * 2, l, 'sine', 0.03, 0, d)
    })
  },
  firework: () => {
    tone(900 + Math.random() * 400, 0.5, 'sine', 0.04, -700)
    setTimeout(() => noise(0.4, 0.18), 450)
  },
  splat: () => {
    noise(0.35, 0.3)
    tone(120, 0.4, 'sine', 0.15, -60)
  },
}
