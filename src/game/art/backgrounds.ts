import Phaser from 'phaser'
import { make, poly, rng, shade, type G } from './util'
import { W, H } from '../constants'

function gradient(g: G, top: number, bottom: number, w: number, h: number) {
  const steps = 48
  const tr = (top >> 16) & 255, tg = (top >> 8) & 255, tb = top & 255
  const br = (bottom >> 16) & 255, bg = (bottom >> 8) & 255, bb = bottom & 255
  for (let i = 0; i < steps; i++) {
    const t = i / (steps - 1)
    const c = (Math.round(tr + (br - tr) * t) << 16) | (Math.round(tg + (bg - tg) * t) << 8) | Math.round(tb + (bb - tb) * t)
    g.fillStyle(c, 1)
    g.fillRect(0, Math.floor((i * h) / steps), w, Math.ceil(h / steps) + 1)
  }
}

/** chaîne de montagnes bouclable horizontalement */
function range(g: G, seed: number, base: number, amp: number, color: number, snow: number | null, peaks: number, w: number, h: number) {
  const r = rng(seed)
  const pts: number[] = [0, h]
  const n = peaks * 2
  const ys: number[] = []
  for (let i = 0; i <= n; i++) {
    const isPeak = i % 2 === 1
    ys.push(isPeak ? base - amp * (0.55 + r() * 0.45) : base - amp * (0.05 + r() * 0.25))
  }
  ys[n] = ys[0]
  for (let i = 0; i <= n; i++) pts.push((i / n) * w + (i % 2 ? (r() - 0.5) * (w / n) * 0.4 : 0), ys[i])
  pts.push(w, h)
  poly(g, pts, color)
  // face ombrée de chaque pic
  for (let i = 1; i < n; i += 2) {
    const px = pts[2 + i * 2], py = pts[3 + i * 2]
    const nx = pts[2 + (i + 1) * 2], ny = pts[3 + (i + 1) * 2]
    poly(g, [px, py, nx, ny, nx, h, px + (nx - px) * 0.3, h], shade(color, 0.85))
    if (snow !== null) {
      const lx = pts[2 + (i - 1) * 2], ly = pts[3 + (i - 1) * 2]
      const f = 0.32
      const ax = px + (lx - px) * f, ay = py + (ly - py) * f
      const bx = px + (nx - px) * f, by = py + (ny - py) * f
      poly(g, [px, py, bx, by, px + (bx - px) * 0.5, by - 4, (ax + bx) / 2, (ay + by) / 2 + 8, ax + (px - ax) * 0.4, ay + 2, ax, ay], snow)
      poly(g, [px, py, bx, by, px + (bx - px) * 0.5, by - 4], shade(snow, 0.88))
    }
  }
}

function cloud(g: G) {
  g.fillStyle(0xffffff, 0.95)
  g.fillCircle(60, 50, 30)
  g.fillCircle(100, 40, 38)
  g.fillCircle(145, 52, 28)
  g.fillRoundedRect(30, 50, 150, 30, 15)
  g.fillStyle(0xdde8f3, 1)
  g.fillRoundedRect(36, 68, 140, 12, 6)
}

function forest(g: G, seed: number, color: number, base: number, w: number, h: number, snowy: boolean) {
  const r = rng(seed)
  g.fillStyle(color, 1)
  g.fillRect(0, base, w, h - base)
  for (let x = -20; x < w + 20; x += 18 + r() * 16) {
    const th = 50 + r() * 70
    const tw = th * 0.42
    const xx = x
    const by = base + 6 + r() * 10
    poly(g, [xx, by - th, xx + tw / 2, by, xx - tw / 2, by], color)
    if (snowy) poly(g, [xx, by - th, xx + tw * 0.14, by - th * 0.7, xx - tw * 0.14, by - th * 0.7], 0xf0f6ff)
  }
}

export function buildBackgrounds(scene: Phaser.Scene) {
  make(scene, 'sky_day', 16, H, (g) => gradient(g, 0x4aa3df, 0xd8f0ff, 16, H))
  make(scene, 'sky_snow', 16, H, (g) => gradient(g, 0x7fa7c9, 0xeef5fb, 16, H))
  make(scene, 'sky_sunset', 16, H, (g) => gradient(g, 0x2b4c7e, 0xffb26b, 16, H))
  make(scene, 'sky_dawn', 16, H, (g) => gradient(g, 0x6a8fd0, 0xffd6a5, 16, H))
  make(scene, 'cloud', 200, 90, cloud)

  make(scene, 'mtn_far', W, H, (g) => range(g, 11, 430, 300, 0x9bb5d4, 0xf4f8ff, 5, W, H))
  make(scene, 'mtn_mid', W, H, (g) => range(g, 23, 520, 260, 0x6f8fb3, 0xeaf2fb, 4, W, H))
  make(scene, 'hills', W, H, (g) => forest(g, 5, 0x2f6b45, 560, W, H, false))
  make(scene, 'hills_snow', W, H, (g) => forest(g, 9, 0x3d6a7d, 560, W, H, true))
  make(scene, 'mtn_far_sunset', W, H, (g) => range(g, 11, 430, 300, 0x8a6f9e, 0xffe3d0, 5, W, H))
  make(scene, 'mtn_mid_sunset', W, H, (g) => range(g, 23, 520, 260, 0x5e4f7d, 0xffd2b8, 4, W, H))

  make(scene, 'sky_night', 16, H, (g) => gradient(g, 0x0b1430, 0x3a4f86, 16, H))
  make(scene, 'sky_forest', 16, H, (g) => gradient(g, 0x5fa8d3, 0xe3f4e0, 16, H))
  make(scene, 'sky_lake', 16, H, (g) => gradient(g, 0x3d8fd1, 0xc9f0ff, 16, H))
  make(scene, 'hills_forest', W, H, (g) => {
    forest(g, 17, 0x24553a, 470, W, H, false)
    forest(g, 31, 0x1d4630, 560, W, H, false)
  })
  make(scene, 'lake_band', W, H, (g) => {
    g.fillStyle(0x3fb5d1, 1)
    g.fillRect(0, 540, W, H - 540)
    g.fillStyle(0x7fd6ea, 1)
    for (let x = 0; x < W; x += 90) g.fillRect(x + 20, 560 + ((x / 90) % 3) * 20, 50, 3)
    g.fillStyle(0x2f9cb8, 1)
    g.fillRect(0, 540, W, 8)
  })
  make(scene, 'hills_rock', W, H, (g) => range(g, 77, 640, 160, 0x7d8794, 0xf4f8ff, 6, W, H))
  make(scene, 'stars', W, H / 2, (g) => {
    const r = rng(3)
    for (let i = 0; i < 120; i++) {
      g.fillStyle(0xffffff, 0.4 + r() * 0.6)
      g.fillCircle(r() * W, r() * (H / 2), r() < 0.1 ? 2 : 1)
    }
  })
  make(scene, 'village_back', W, H, (g) => {
    const r = rng(8)
    for (let i = 0; i < 9; i++) {
      const x = i * 150 + r() * 40
      const y = 520 + r() * 20
      const c = [0xe9e2d0, 0xd9c7a7, 0xf2efe6][i % 3]
      g.fillStyle(c, 1)
      g.fillRect(x, y - 60, 90, 120)
      poly(g, [x - 12, y - 52, x + 45, y - 100, x + 102, y - 52], 0x7a3b22)
      g.fillStyle(0x5d7a96, 1)
      g.fillRect(x + 20, y - 30, 16, 16)
      g.fillRect(x + 56, y - 30, 16, 16)
    }
  })

  // Le Cervin (pour la carte et la fin)
  make(scene, 'cervin', 700, 520, (g) => {
    poly(g, [0, 520, 210, 260, 300, 150, 340, 30, 372, 10, 380, 60, 430, 120, 470, 250, 700, 520], 0x7d8fa8)
    poly(g, [372, 10, 380, 60, 430, 120, 470, 250, 700, 520, 420, 520, 400, 200], 0x5f7089)
    poly(g, [340, 30, 372, 10, 380, 60, 400, 110, 370, 150, 350, 120, 320, 140, 300, 150], 0xf8fbff)
    poly(g, [372, 10, 380, 60, 400, 110, 384, 120], 0xd7e2ef)
    poly(g, [210, 260, 260, 200, 280, 240, 240, 270], 0xf0f5fb)
    poly(g, [430, 120, 470, 250, 450, 230, 440, 180], 0xe1e9f3)
  })
}
