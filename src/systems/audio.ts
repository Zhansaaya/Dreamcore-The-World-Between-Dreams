import type { Surface } from '../game/types'

/**
 * Audio Manager — every sound is synthesised with the Web Audio API,
 * so the game needs no audio files. Nothing plays until init() is
 * called from a user gesture (browsers block autoplay otherwise).
 */

type Wave = OscillatorType

interface MusicSpec {
  notes: number[] // midi
  interval: number // seconds between chords
  wave: Wave
  gain: number
}

interface Preset {
  hum?: { f: number; g: number }
  buzz?: number
  noise?: { type: 'white' | 'brown'; freq: number; gain: number; lfo?: number }
  wind?: number
  vhs?: number
  voices?: number // chance per tick
  music?: MusicSpec
  musicBox?: boolean
  knocks?: boolean
  birds?: boolean
  drone?: boolean
  reverb: number
}

const DREAMY = [62, 66, 69, 73, 76, 78, 81]
const MINOR = [57, 60, 64, 67, 71, 72, 76]
const LOW = [45, 48, 52, 55, 59, 60]
const WARM = [60, 64, 67, 71, 72, 74, 79]

const PRESETS: Record<string, Preset> = {
  menu: { noise: { type: 'brown', freq: 380, gain: 0.05 }, wind: 0.035, vhs: 0.006, music: { notes: DREAMY, interval: 7, wave: 'sine', gain: 0.05 }, reverb: 0.55 },
  bedroom: { hum: { f: 55, g: 0.02 }, noise: { type: 'brown', freq: 300, gain: 0.045 }, vhs: 0.007, voices: 0.12, music: { notes: DREAMY, interval: 9, wave: 'triangle', gain: 0.03 }, reverb: 0.15 },
  hallway: { hum: { f: 60, g: 0.035 }, buzz: 0.006, noise: { type: 'brown', freq: 500, gain: 0.04 }, voices: 0.22, music: { notes: MINOR, interval: 11, wave: 'sine', gain: 0.03 }, reverb: 0.5 },
  islands: { wind: 0.13, noise: { type: 'white', freq: 900, gain: 0.012 }, music: { notes: DREAMY, interval: 6, wave: 'sine', gain: 0.05 }, reverb: 0.3 },
  playground: { wind: 0.08, noise: { type: 'brown', freq: 400, gain: 0.03 }, voices: 0.18, musicBox: true, music: { notes: MINOR, interval: 10, wave: 'triangle', gain: 0.025 }, reverb: 0.25 },
  pool: { hum: { f: 50, g: 0.025 }, noise: { type: 'brown', freq: 700, gain: 0.05, lfo: 0.08 }, voices: 0.1, music: { notes: DREAMY, interval: 12, wave: 'sine', gain: 0.03 }, reverb: 0.9 },
  library: { hum: { f: 45, g: 0.02 }, noise: { type: 'brown', freq: 260, gain: 0.035 }, voices: 0.25, music: { notes: LOW, interval: 10, wave: 'triangle', gain: 0.03 }, reverb: 0.65 },
  redroom: { hum: { f: 40, g: 0.06 }, drone: true, noise: { type: 'brown', freq: 200, gain: 0.04 }, knocks: true, reverb: 0.4 },
  exit: { noise: { type: 'white', freq: 2400, gain: 0.006 }, birds: true, music: { notes: WARM, interval: 8, wave: 'sine', gain: 0.04 }, reverb: 0.2 },
}

interface Amb {
  out: GainNode
  sources: AudioScheduledSourceNode[]
  timers: number[]
}

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12)

class AudioManager {
  ctx: AudioContext | null = null
  private master!: GainNode
  private filter!: BiquadFilterNode
  private musicBus!: GainNode
  private ambBus!: GainNode
  private sfxBus!: GainNode
  private reverbIn!: GainNode
  private sfxSend!: GainNode
  private musicSend!: GainNode
  private white!: AudioBuffer
  private brown!: AudioBuffer
  private current: Amb | null = null
  private pendingLoc = 'menu'
  private vol = { master: 0.8, music: 0.6, ambience: 0.75, sfx: 0.85 }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {})
      return
    }
    const AC: typeof AudioContext | undefined = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    const ctx = new AC()
    this.ctx = ctx

    this.master = ctx.createGain()
    this.filter = ctx.createBiquadFilter()
    this.filter.type = 'lowpass'
    this.filter.frequency.value = 20000
    this.master.connect(this.filter)
    this.filter.connect(ctx.destination)

    this.musicBus = ctx.createGain()
    this.ambBus = ctx.createGain()
    this.sfxBus = ctx.createGain()
    this.musicBus.connect(this.master)
    this.ambBus.connect(this.master)
    this.sfxBus.connect(this.master)

    const reverb = ctx.createConvolver()
    reverb.buffer = this.impulse(3.4)
    this.reverbIn = ctx.createGain()
    const revOut = ctx.createGain()
    revOut.gain.value = 0.9
    this.reverbIn.connect(reverb)
    reverb.connect(revOut)
    revOut.connect(this.master)

    this.sfxSend = ctx.createGain()
    this.musicSend = ctx.createGain()
    this.musicSend.gain.value = 0.7
    this.sfxBus.connect(this.sfxSend)
    this.sfxSend.connect(this.reverbIn)
    this.musicBus.connect(this.musicSend)
    this.musicSend.connect(this.reverbIn)
    const ambSend = ctx.createGain()
    ambSend.gain.value = 0.25
    this.ambBus.connect(ambSend)
    ambSend.connect(this.reverbIn)

    this.white = this.makeNoise('white')
    this.brown = this.makeNoise('brown')
    this.applyVolumes(this.vol)
    this.setLocation(this.pendingLoc, true)
  }

  get ready() {
    return !!this.ctx
  }

  applyVolumes(v: { master: number; music: number; ambience: number; sfx: number }) {
    this.vol = { master: v.master, music: v.music, ambience: v.ambience, sfx: v.sfx }
    if (!this.ctx) return
    const t = this.ctx.currentTime
    this.master.gain.setTargetAtTime(v.master, t, 0.05)
    this.musicBus.gain.setTargetAtTime(v.music, t, 0.05)
    this.ambBus.gain.setTargetAtTime(v.ambience, t, 0.05)
    this.sfxBus.gain.setTargetAtTime(v.sfx, t, 0.05)
  }

  setUnderwater(b: boolean) {
    if (!this.ctx) return
    this.filter.frequency.setTargetAtTime(b ? 520 : 20000, this.ctx.currentTime, 0.15)
  }

  setLocation(loc: string, force = false) {
    if (!this.ctx) {
      this.pendingLoc = loc
      return
    }
    if (!force && loc === this.pendingLoc && this.current) return
    this.pendingLoc = loc
    const p = PRESETS[loc] ?? PRESETS.menu
    if (this.current) this.stopAmb(this.current)
    this.current = this.buildAmb(p)
    this.sfxSend.gain.setTargetAtTime(p.reverb, this.ctx.currentTime, 0.3)
  }

  // ---------- building blocks ----------
  private makeNoise(kind: 'white' | 'brown') {
    const ctx = this.ctx!
    const len = ctx.sampleRate * 2
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const d = buf.getChannelData(0)
    let last = 0
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1
      if (kind === 'white') d[i] = w
      else {
        last = (last + 0.02 * w) / 1.02
        d[i] = last * 3.5
      }
    }
    return buf
  }

  private impulse(sec: number) {
    const ctx = this.ctx!
    const len = Math.floor(ctx.sampleRate * sec)
    const buf = ctx.createBuffer(2, len, ctx.sampleRate)
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c)
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2)
    }
    return buf
  }

  private noiseSrc(kind: 'white' | 'brown', loop = true) {
    const s = this.ctx!.createBufferSource()
    s.buffer = kind === 'white' ? this.white : this.brown
    s.loop = loop
    return s
  }

  private env(g: GainNode, t: number, peak: number, attack: number, decay: number) {
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(peak, t + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
  }

  private buildAmb(p: Preset): Amb {
    const ctx = this.ctx!
    const now = ctx.currentTime
    const out = ctx.createGain()
    out.gain.value = 0
    out.connect(this.ambBus)
    const amb: Amb = { out, sources: [], timers: [] }

    if (p.hum) {
      ;[p.hum.f, p.hum.f * 2.01, p.hum.f * 3.02].forEach((f, i) => {
        const o = ctx.createOscillator()
        o.frequency.value = f
        const g = ctx.createGain()
        g.gain.value = p.hum!.g / (i + 1)
        o.connect(g).connect(out)
        o.start()
        amb.sources.push(o)
      })
    }
    if (p.drone) {
      ;[41, 61.5, 82.3].forEach((f) => {
        const o = ctx.createOscillator()
        o.type = 'sawtooth'
        o.frequency.value = f
        const lp = ctx.createBiquadFilter()
        lp.type = 'lowpass'
        lp.frequency.value = 220
        const g = ctx.createGain()
        g.gain.value = 0.012
        const lfo = ctx.createOscillator()
        lfo.frequency.value = 0.07 + Math.random() * 0.05
        const lg = ctx.createGain()
        lg.gain.value = 0.008
        lfo.connect(lg).connect(g.gain)
        o.connect(lp).connect(g).connect(out)
        o.start()
        lfo.start()
        amb.sources.push(o, lfo)
      })
    }
    if (p.buzz) {
      const o = ctx.createOscillator()
      o.type = 'sawtooth'
      o.frequency.value = 120
      const bp = ctx.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.value = 240
      bp.Q.value = 3
      const g = ctx.createGain()
      g.gain.value = p.buzz
      o.connect(bp).connect(g).connect(out)
      o.start()
      amb.sources.push(o)
    }
    if (p.noise) {
      const s = this.noiseSrc(p.noise.type)
      const f = ctx.createBiquadFilter()
      f.type = 'lowpass'
      f.frequency.value = p.noise.freq
      const g = ctx.createGain()
      g.gain.value = p.noise.gain
      s.connect(f).connect(g).connect(out)
      if (p.noise.lfo) {
        const lfo = ctx.createOscillator()
        lfo.frequency.value = p.noise.lfo
        const lg = ctx.createGain()
        lg.gain.value = p.noise.freq * 0.5
        lfo.connect(lg).connect(f.frequency)
        lfo.start()
        amb.sources.push(lfo)
      }
      s.start(now, Math.random())
      amb.sources.push(s)
    }
    if (p.wind) {
      const s = this.noiseSrc('white')
      const bp = ctx.createBiquadFilter()
      bp.type = 'bandpass'
      bp.frequency.value = 500
      bp.Q.value = 0.9
      const g = ctx.createGain()
      g.gain.value = p.wind
      const lfo = ctx.createOscillator()
      lfo.frequency.value = 0.06
      const lg = ctx.createGain()
      lg.gain.value = 320
      lfo.connect(lg).connect(bp.frequency)
      const lfo2 = ctx.createOscillator()
      lfo2.frequency.value = 0.11
      const lg2 = ctx.createGain()
      lg2.gain.value = p.wind * 0.6
      lfo2.connect(lg2).connect(g.gain)
      s.connect(bp).connect(g).connect(out)
      s.start(now, Math.random())
      lfo.start()
      lfo2.start()
      amb.sources.push(s, lfo, lfo2)
    }
    if (p.vhs) {
      const s = this.noiseSrc('white')
      const hp = ctx.createBiquadFilter()
      hp.type = 'highpass'
      hp.frequency.value = 5500
      const g = ctx.createGain()
      g.gain.value = p.vhs
      s.connect(hp).connect(g).connect(out)
      s.start(now, Math.random())
      amb.sources.push(s)
    }
    if (p.music) {
      const m = p.music
      amb.timers.push(window.setTimeout(() => this.chord(m), 1500))
      amb.timers.push(window.setInterval(() => this.chord(m), m.interval * 1000))
    }
    if (p.voices) {
      const chance = p.voices
      amb.timers.push(window.setInterval(() => Math.random() < chance && this.voice(), 4000))
    }
    if (p.musicBox) amb.timers.push(window.setInterval(() => Math.random() < 0.35 && this.musicBox(0.5), 9000))
    if (p.knocks) amb.timers.push(window.setInterval(() => Math.random() < 0.3 && this.play('knock'), 7000))
    if (p.birds) amb.timers.push(window.setInterval(() => Math.random() < 0.5 && this.bird(), 3000))

    out.gain.linearRampToValueAtTime(1, now + 2.5)
    return amb
  }

  private stopAmb(a: Amb) {
    const ctx = this.ctx!
    const now = ctx.currentTime
    a.timers.forEach((t) => {
      clearInterval(t)
      clearTimeout(t)
    })
    a.out.gain.cancelScheduledValues(now)
    a.out.gain.setValueAtTime(a.out.gain.value, now)
    a.out.gain.linearRampToValueAtTime(0, now + 1.6)
    window.setTimeout(() => {
      a.sources.forEach((s) => {
        try {
          s.stop()
        } catch {
          /* already stopped */
        }
      })
      a.out.disconnect()
    }, 1900)
  }

  private chord(m: MusicSpec) {
    if (!this.ctx) return
    const ctx = this.ctx
    const t = ctx.currentTime
    const picks = [...m.notes].sort(() => Math.random() - 0.5).slice(0, 3)
    picks.forEach((n, i) => {
      const o = ctx.createOscillator()
      o.type = m.wave
      o.frequency.value = mtof(n - 12)
      o.detune.value = (Math.random() - 0.5) * 14
      const lp = ctx.createBiquadFilter()
      lp.type = 'lowpass'
      lp.frequency.value = 1400
      const g = ctx.createGain()
      const start = t + i * 0.35
      g.gain.setValueAtTime(0.0001, start)
      g.gain.linearRampToValueAtTime(m.gain, start + 2.4)
      g.gain.linearRampToValueAtTime(m.gain * 0.7, start + 4)
      g.gain.exponentialRampToValueAtTime(0.0001, start + 8.5)
      o.connect(lp).connect(g).connect(this.musicBus)
      o.start(start)
      o.stop(start + 9)
    })
  }

  private voice() {
    if (!this.ctx) return
    const ctx = this.ctx
    const t = ctx.currentTime
    const s = this.noiseSrc('white', false)
    const f1 = ctx.createBiquadFilter()
    f1.type = 'bandpass'
    f1.frequency.value = 400 + Math.random() * 400
    f1.Q.value = 7
    const f2 = ctx.createBiquadFilter()
    f2.type = 'bandpass'
    f2.frequency.value = 1100 + Math.random() * 1000
    f2.Q.value = 9
    const g = ctx.createGain()
    g.gain.value = 0
    const pan = ctx.createStereoPanner()
    pan.pan.value = Math.random() * 2 - 1
    s.connect(f1).connect(g)
    s.connect(f2).connect(g)
    g.connect(pan).connect(this.ambBus)
    const syll = 3 + Math.floor(Math.random() * 5)
    let tt = t
    for (let i = 0; i < syll; i++) {
      const len = 0.1 + Math.random() * 0.18
      g.gain.setValueAtTime(0, tt)
      g.gain.linearRampToValueAtTime(0.09 + Math.random() * 0.06, tt + len * 0.3)
      g.gain.linearRampToValueAtTime(0, tt + len)
      f1.frequency.setValueAtTime(350 + Math.random() * 500, tt)
      tt += len + Math.random() * 0.08
    }
    s.start(t, Math.random())
    s.stop(tt + 0.2)
  }

  private bird() {
    const ctx = this.ctx!
    const t = ctx.currentTime
    const chirps = 2 + Math.floor(Math.random() * 3)
    for (let i = 0; i < chirps; i++) {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      const st = t + i * 0.14
      o.frequency.setValueAtTime(2600 + Math.random() * 900, st)
      o.frequency.exponentialRampToValueAtTime(1800 + Math.random() * 500, st + 0.09)
      this.env(g, st, 0.015, 0.01, 0.1)
      const pan = ctx.createStereoPanner()
      pan.pan.value = Math.random() * 2 - 1
      o.connect(g).connect(pan).connect(this.ambBus)
      o.start(st)
      o.stop(st + 0.15)
    }
  }

  musicBox(vol = 1) {
    if (!this.ctx) return
    const ctx = this.ctx
    const notes = [76, 79, 83, 81, 79, 76, 74, 76, 71]
    const t = ctx.currentTime
    notes.forEach((n, i) => {
      const st = t + i * 0.38 + (i === notes.length - 1 ? 0.4 : 0)
      ;[1, 2.01].forEach((h, k) => {
        const o = ctx.createOscillator()
        o.frequency.value = mtof(n) * h
        const g = ctx.createGain()
        this.env(g, st, (k === 0 ? 0.06 : 0.015) * vol, 0.005, 1.4)
        o.connect(g).connect(this.sfxBus)
        o.start(st)
        o.stop(st + 1.5)
      })
    })
  }

  footstep(surface: Surface, run: boolean) {
    if (!this.ctx) return
    const ctx = this.ctx
    const t = ctx.currentTime
    const s = this.noiseSrc(surface === 'carpet' || surface === 'sand' || surface === 'grass' ? 'brown' : 'white', false)
    const f = ctx.createBiquadFilter()
    f.type = 'lowpass'
    const freq: Record<Surface, number> = { carpet: 500, wood: 1100, tile: 2600, grass: 1500, sand: 900, stone: 1700, water: 700 }
    f.frequency.value = freq[surface] * (0.85 + Math.random() * 0.3)
    const g = ctx.createGain()
    const vol = (run ? 0.32 : 0.22) * (surface === 'carpet' ? 0.7 : 1)
    this.env(g, t, vol, 0.008, surface === 'tile' ? 0.09 : 0.13)
    s.connect(f).connect(g).connect(this.sfxBus)
    s.start(t, Math.random() * 1.5)
    s.stop(t + 0.25)
    if (surface === 'tile' || surface === 'wood') {
      const o = ctx.createOscillator()
      o.frequency.setValueAtTime(surface === 'tile' ? 180 : 110, t)
      o.frequency.exponentialRampToValueAtTime(60, t + 0.08)
      const g2 = ctx.createGain()
      this.env(g2, t, vol * 0.5, 0.004, 0.08)
      o.connect(g2).connect(this.sfxBus)
      o.start(t)
      o.stop(t + 0.12)
    }
  }

  /** One-shot sound effects. Returns nothing; safe to call before init. */
  play(name: 'door' | 'locked' | 'pickup' | 'tv' | 'tick' | 'whoosh' | 'splash' | 'shelf' | 'knock' | 'chime' | 'radio' | 'ending' | 'jump' | 'land' | 'paper') {
    if (!this.ctx) return
    const ctx = this.ctx
    const t = ctx.currentTime
    const out = this.sfxBus
    const noiseBurst = (kind: 'white' | 'brown', type: BiquadFilterType, freq: number, peak: number, attack: number, decay: number, at = t, q = 1) => {
      const s = this.noiseSrc(kind, false)
      const f = ctx.createBiquadFilter()
      f.type = type
      f.frequency.value = freq
      f.Q.value = q
      const g = ctx.createGain()
      this.env(g, at, peak, attack, decay)
      s.connect(f).connect(g).connect(out)
      s.start(at, Math.random())
      s.stop(at + attack + decay + 0.1)
      return f
    }
    const tone = (freq: number, peak: number, attack: number, decay: number, at = t, type: Wave = 'sine', to?: number) => {
      const o = ctx.createOscillator()
      o.type = type
      o.frequency.setValueAtTime(freq, at)
      if (to) o.frequency.exponentialRampToValueAtTime(to, at + attack + decay)
      const g = ctx.createGain()
      this.env(g, at, peak, attack, decay)
      o.connect(g).connect(out)
      o.start(at)
      o.stop(at + attack + decay + 0.1)
    }
    switch (name) {
      case 'door': {
        const o = ctx.createOscillator()
        o.type = 'sawtooth'
        o.frequency.value = 85
        const vib = ctx.createOscillator()
        vib.frequency.value = 9
        const vg = ctx.createGain()
        vg.gain.value = 14
        vib.connect(vg).connect(o.frequency)
        const bp = ctx.createBiquadFilter()
        bp.type = 'bandpass'
        bp.Q.value = 7
        bp.frequency.setValueAtTime(450, t)
        bp.frequency.linearRampToValueAtTime(1150, t + 0.8)
        const g = ctx.createGain()
        g.gain.setValueAtTime(0.0001, t)
        g.gain.linearRampToValueAtTime(0.12, t + 0.15)
        g.gain.linearRampToValueAtTime(0.0001, t + 0.85)
        o.connect(bp).connect(g).connect(out)
        o.start(t)
        vib.start(t)
        o.stop(t + 0.9)
        vib.stop(t + 0.9)
        tone(70, 0.25, 0.01, 0.3, t + 0.55, 'sine', 38)
        break
      }
      case 'locked':
        noiseBurst('brown', 'lowpass', 400, 0.4, 0.005, 0.09)
        noiseBurst('brown', 'lowpass', 400, 0.35, 0.005, 0.09, t + 0.13)
        tone(1400, 0.02, 0.002, 0.05, t + 0.02, 'square')
        break
      case 'pickup':
        ;[880, 1318.5, 1760, 2637].forEach((f, i) => tone(f, 0.06 / (i + 1), 0.005, 1.6, t + i * 0.05))
        break
      case 'tv':
        noiseBurst('white', 'highpass', 900, 0.12, 0.01, 0.9)
        tone(15700, 0.01, 0.01, 1.2)
        break
      case 'tick':
        for (let i = 0; i < 4; i++) noiseBurst('white', 'highpass', 3500, 0.12, 0.001, 0.03, t + i * 0.5)
        break
      case 'whoosh': {
        const f = noiseBurst('white', 'bandpass', 300, 0.12, 0.45, 0.6, t, 2)
        f.frequency.setValueAtTime(250, t)
        f.frequency.exponentialRampToValueAtTime(2400, t + 0.45)
        f.frequency.exponentialRampToValueAtTime(200, t + 1.05)
        break
      }
      case 'splash':
        noiseBurst('white', 'lowpass', 1600, 0.3, 0.01, 0.6)
        noiseBurst('brown', 'lowpass', 300, 0.3, 0.02, 0.5)
        break
      case 'shelf':
        noiseBurst('brown', 'lowpass', 220, 0.5, 0.2, 1.4)
        tone(55, 0.1, 0.3, 1.2, t, 'triangle', 40)
        break
      case 'knock':
        noiseBurst('brown', 'lowpass', 180, 0.35, 0.004, 0.15)
        noiseBurst('brown', 'lowpass', 180, 0.3, 0.004, 0.15, t + 0.28)
        break
      case 'chime':
        tone(1046.5, 0.025, 0.01, 0.9)
        tone(1567.9, 0.012, 0.01, 0.9, t + 0.06)
        break
      case 'radio': {
        noiseBurst('white', 'bandpass', 1500, 0.08, 0.05, 3.2, t, 0.8)
        for (let i = 0; i < 3; i++) window.setTimeout(() => this.voice(), 400 + i * 900)
        break
      }
      case 'ending':
        ;[48, 55, 60, 64, 67, 72].forEach((n, i) => tone(mtof(n), 0.05, 2 + i * 0.2, 6, t, 'triangle'))
        break
      case 'jump':
        noiseBurst('brown', 'lowpass', 600, 0.08, 0.01, 0.1)
        break
      case 'land':
        noiseBurst('brown', 'lowpass', 300, 0.25, 0.005, 0.15)
        break
      case 'paper':
        noiseBurst('white', 'bandpass', 3000, 0.06, 0.02, 0.25, t, 1.5)
        noiseBurst('white', 'bandpass', 4200, 0.04, 0.02, 0.2, t + 0.15, 1.5)
        break
    }
  }
}

export const audio = new AudioManager()
