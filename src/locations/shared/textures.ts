import * as THREE from 'three'

/** Procedural canvas textures — the whole world is drawn in code, no image files. */

export type TexKey =
  | 'carpet'
  | 'wallpaper'
  | 'wallpaperPink'
  | 'tiles'
  | 'wood'
  | 'grass'
  | 'sand'
  | 'books'
  | 'paper'
  | 'red'
  | 'stone'
  | 'plaster'
  | 'rug'
  | 'cloud'
  | 'glow'
  | 'moon'
  | 'water'

type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void

function speckle(c: CanvasRenderingContext2D, w: number, h: number, n: number, colors: string[], size = 2, alpha = 0.25) {
  c.globalAlpha = alpha
  for (let i = 0; i < n; i++) {
    c.fillStyle = colors[i % colors.length]
    c.fillRect(Math.random() * w, Math.random() * h, size, size)
  }
  c.globalAlpha = 1
}

const GEN: Record<TexKey, { w: number; h: number; draw: Draw }> = {
  carpet: {
    w: 256,
    h: 256,
    draw: (c, w, h) => {
      c.fillStyle = '#5a467c'
      c.fillRect(0, 0, w, h)
      c.strokeStyle = '#6e5a95'
      c.lineWidth = 3
      for (let y = 0; y <= h; y += 64)
        for (let x = 0; x <= w; x += 64) {
          c.beginPath()
          c.moveTo(x, y - 24)
          c.lineTo(x + 24, y)
          c.lineTo(x, y + 24)
          c.lineTo(x - 24, y)
          c.closePath()
          c.stroke()
        }
      c.fillStyle = '#c9a76a'
      for (let y = 32; y < h; y += 64) for (let x = 32; x < w; x += 64) c.fillRect(x - 3, y - 3, 6, 6)
      speckle(c, w, h, 4000, ['#3b2d55', '#7d69a4'], 2, 0.35)
    },
  },
  wallpaper: {
    w: 256,
    h: 256,
    draw: (c, w, h) => {
      c.fillStyle = '#e6dac8'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#d9cab4'
      for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 12, h)
      c.fillStyle = 'rgba(200,150,170,0.55)'
      for (let y = 16; y < h; y += 48)
        for (let x = 22; x < w; x += 32) {
          c.beginPath()
          c.arc(x, y + ((x / 32) % 2) * 24, 3, 0, Math.PI * 2)
          c.fill()
        }
      const g = c.createLinearGradient(0, 0, 0, h)
      g.addColorStop(0, 'rgba(0,0,0,0)')
      g.addColorStop(1, 'rgba(80,60,40,0.12)')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
      speckle(c, w, h, 1200, ['#b8a890'], 2, 0.2)
    },
  },
  wallpaperPink: {
    w: 256,
    h: 256,
    draw: (c, w, h) => {
      c.fillStyle = '#d7b9c9'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#cbaabd'
      for (let x = 0; x < w; x += 24) c.fillRect(x, 0, 6, h)
      speckle(c, w, h, 1500, ['#b08aa0', '#f0d8e4'], 2, 0.25)
    },
  },
  tiles: {
    w: 256,
    h: 256,
    draw: (c, w, h) => {
      c.fillStyle = '#eaf7fb'
      c.fillRect(0, 0, w, h)
      const s = 32
      for (let y = 0; y < h; y += s)
        for (let x = 0; x < w; x += s) {
          const v = Math.random() * 14
          c.fillStyle = `rgb(${176 + v},${222 + v / 2},${236})`
          c.fillRect(x + 2, y + 2, s - 4, s - 4)
        }
      speckle(c, w, h, 600, ['#ffffff'], 2, 0.3)
    },
  },
  wood: {
    w: 256,
    h: 256,
    draw: (c, w, h) => {
      const ph = 32
      for (let y = 0; y < h; y += ph) {
        const v = Math.random() * 20
        c.fillStyle = `rgb(${118 + v},${96 + v},${84 + v})`
        c.fillRect(0, y, w, ph)
        c.fillStyle = 'rgba(40,25,20,0.5)'
        c.fillRect(0, y, w, 2)
        const off = Math.random() * w
        c.fillRect(off, y, 2, ph)
        c.strokeStyle = 'rgba(60,40,30,0.25)'
        for (let k = 0; k < 4; k++) {
          c.beginPath()
          const yy = y + 6 + Math.random() * (ph - 10)
          c.moveTo(0, yy)
          c.bezierCurveTo(w * 0.3, yy + 3, w * 0.6, yy - 3, w, yy)
          c.stroke()
        }
      }
    },
  },
  grass: {
    w: 256,
    h: 256,
    draw: (c, w, h) => {
      c.fillStyle = '#4c4767'
      c.fillRect(0, 0, w, h)
      speckle(c, w, h, 9000, ['#5d5880', '#3d3856', '#6a6390', '#55607a'], 2, 0.5)
    },
  },
  sand: {
    w: 256,
    h: 256,
    draw: (c, w, h) => {
      c.fillStyle = '#cdb9a6'
      c.fillRect(0, 0, w, h)
      speckle(c, w, h, 9000, ['#b8a390', '#e0d0bf', '#a8907e'], 2, 0.5)
    },
  },
  books: {
    w: 512,
    h: 512,
    draw: (c, w, h) => {
      c.fillStyle = '#20141a'
      c.fillRect(0, 0, w, h)
      const palette = ['#6b3a4a', '#3c4a6b', '#4f6b5a', '#8a6a4a', '#5a3c6b', '#7a5060', '#3a3a4a', '#9a8a7a', '#4a2a3a', '#6a6a8a']
      const rowH = 128
      for (let y = 0; y < h; y += rowH) {
        c.fillStyle = '#3a2a22'
        c.fillRect(0, y + rowH - 12, w, 12)
        let x = 0
        while (x < w) {
          const bw = 10 + Math.random() * 16
          const bh = 76 + Math.random() * 36
          c.fillStyle = palette[Math.floor(Math.random() * palette.length)]
          c.fillRect(x, y + rowH - 12 - bh, bw - 1, bh)
          c.fillStyle = 'rgba(220,190,120,0.55)'
          c.fillRect(x + 2, y + rowH - 12 - bh + 10, bw - 5, 2)
          c.fillRect(x + 2, y + rowH - 12 - 16, bw - 5, 2)
          c.fillStyle = 'rgba(0,0,0,0.25)'
          c.fillRect(x + bw - 3, y + rowH - 12 - bh, 2, bh)
          x += bw
          if (Math.random() < 0.05) x += 14
        }
      }
    },
  },
  paper: {
    w: 128,
    h: 160,
    draw: (c, w, h) => {
      c.fillStyle = '#efe6d2'
      c.fillRect(0, 0, w, h)
      c.strokeStyle = 'rgba(110,130,190,0.45)'
      for (let y = 26; y < h; y += 12) {
        c.beginPath()
        c.moveTo(8, y)
        c.lineTo(w - 8, y)
        c.stroke()
      }
      c.strokeStyle = 'rgba(40,30,60,0.6)'
      for (let y = 24; y < h - 20; y += 12) {
        c.beginPath()
        c.moveTo(12, y)
        let x = 12
        while (x < w - 20 - Math.random() * 40) {
          x += 4 + Math.random() * 6
          c.lineTo(x, y - Math.random() * 4)
        }
        c.stroke()
      }
    },
  },
  red: {
    w: 256,
    h: 256,
    draw: (c, w, h) => {
      c.fillStyle = '#7d0d18'
      c.fillRect(0, 0, w, h)
      speckle(c, w, h, 6000, ['#5c0810', '#9a1a26', '#6a0a14'], 3, 0.4)
    },
  },
  stone: {
    w: 256,
    h: 256,
    draw: (c, w, h) => {
      c.fillStyle = '#8f88a4'
      c.fillRect(0, 0, w, h)
      speckle(c, w, h, 8000, ['#7a7390', '#a49dba', '#6c6680'], 3, 0.45)
    },
  },
  plaster: {
    w: 128,
    h: 128,
    draw: (c, w, h) => {
      c.fillStyle = '#dcd6e4'
      c.fillRect(0, 0, w, h)
      speckle(c, w, h, 2000, ['#c8c0d4', '#ece8f2'], 2, 0.4)
    },
  },
  rug: {
    w: 256,
    h: 256,
    draw: (c, w, h) => {
      c.fillStyle = '#7a5a8a'
      c.fillRect(0, 0, w, h)
      c.strokeStyle = '#e0c8a0'
      c.lineWidth = 8
      c.strokeRect(14, 14, w - 28, h - 28)
      c.lineWidth = 3
      c.strokeRect(34, 34, w - 68, h - 68)
      c.fillStyle = '#c8a0c0'
      c.beginPath()
      c.arc(w / 2, h / 2, 40, 0, Math.PI * 2)
      c.fill()
      speckle(c, w, h, 3000, ['#5a4070', '#9a7aa8'], 2, 0.35)
    },
  },
  cloud: {
    w: 256,
    h: 256,
    draw: (c, w, h) => {
      c.clearRect(0, 0, w, h)
      for (let i = 0; i < 14; i++) {
        const x = w * (0.25 + Math.random() * 0.5)
        const y = h * (0.35 + Math.random() * 0.3)
        const r = 40 + Math.random() * 60
        const g = c.createRadialGradient(x, y, 0, x, y, r)
        g.addColorStop(0, 'rgba(255,255,255,0.5)')
        g.addColorStop(1, 'rgba(255,255,255,0)')
        c.fillStyle = g
        c.fillRect(0, 0, w, h)
      }
    },
  },
  glow: {
    w: 128,
    h: 128,
    draw: (c, w, h) => {
      const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
      g.addColorStop(0, 'rgba(255,255,255,1)')
      g.addColorStop(0.25, 'rgba(255,255,255,0.45)')
      g.addColorStop(1, 'rgba(255,255,255,0)')
      c.fillStyle = g
      c.fillRect(0, 0, w, h)
    },
  },
  moon: {
    w: 256,
    h: 256,
    draw: (c, w, h) => {
      c.fillStyle = '#f4eeff'
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 40; i++) {
        c.fillStyle = `rgba(190,180,215,${0.15 + Math.random() * 0.3})`
        c.beginPath()
        c.arc(Math.random() * w, Math.random() * h, 4 + Math.random() * 22, 0, Math.PI * 2)
        c.fill()
      }
    },
  },
  water: {
    w: 256,
    h: 256,
    draw: (c, w, h) => {
      c.fillStyle = '#808080'
      c.fillRect(0, 0, w, h)
      for (let i = 0; i < 60; i++) {
        const x = Math.random() * w
        const y = Math.random() * h
        const r = 10 + Math.random() * 40
        const g = c.createRadialGradient(x, y, 0, x, y, r)
        const v = Math.random() > 0.5 ? 255 : 0
        g.addColorStop(0, `rgba(${v},${v},${v},0.35)`)
        g.addColorStop(1, `rgba(${v},${v},${v},0)`)
        c.fillStyle = g
        c.fillRect(0, 0, w, h)
      }
    },
  },
}

/** Textures are drawn at 2x resolution for sharpness, then cached forever. */
const SUPERSAMPLE = 2
const ANISOTROPY = 8
const base = new Map<TexKey, THREE.CanvasTexture>()
const variants = new Map<string, THREE.Texture>()

function baseTex(k: TexKey) {
  let t = base.get(k)
  if (!t) {
    const g = GEN[k]
    const cv = document.createElement('canvas')
    cv.width = g.w * SUPERSAMPLE
    cv.height = g.h * SUPERSAMPLE
    const ctx = cv.getContext('2d')!
    ctx.scale(SUPERSAMPLE, SUPERSAMPLE)
    g.draw(ctx, g.w, g.h)
    t = new THREE.CanvasTexture(cv)
    t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.anisotropy = ANISOTROPY
    base.set(k, t)
  }
  return t
}

/**
 * Get a (repeat-adjusted) procedural texture. Variants are cached by key and
 * rounded repeat, so revisiting a location never re-creates or re-uploads
 * textures (no pop-in, no GPU memory growth).
 */
export function tex(k: TexKey, rx = 1, ry = 1): THREE.Texture {
  const b = baseTex(k)
  const qx = Math.round(rx * 20) / 20
  const qy = Math.round(ry * 20) / 20
  if (qx === 1 && qy === 1) return b
  const id = `${k}:${qx}:${qy}`
  let t = variants.get(id)
  if (!t) {
    t = b.clone()
    t.repeat.set(qx, qy)
    variants.set(id, t)
  }
  return t
}

/** One-off canvas texture (signs, photos, TV screens). */
export function makeCanvasTexture(w: number, h: number, draw: Draw) {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  draw(cv.getContext('2d')!, w, h)
  const t = new THREE.CanvasTexture(cv)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = ANISOTROPY
  return t
}

export function textTexture(text: string, opts: { w?: number; h?: number; font?: string; color?: string; bg?: string; align?: CanvasTextAlign } = {}) {
  const w = opts.w ?? 1024
  const h = opts.h ?? 256
  return makeCanvasTexture(w, h, (c) => {
    if (opts.bg) {
      c.fillStyle = opts.bg
      c.fillRect(0, 0, w, h)
    } else c.clearRect(0, 0, w, h)
    c.fillStyle = opts.color ?? '#3a1018'
    c.font = opts.font ?? 'italic 92px Georgia, serif'
    c.textAlign = opts.align ?? 'center'
    c.textBaseline = 'middle'
    const lines = text.split('\n')
    lines.forEach((line, i) => c.fillText(line, opts.align === 'left' ? 20 : w / 2, h / 2 + (i - (lines.length - 1) / 2) * (h / (lines.length + 0.5))))
  })
}
