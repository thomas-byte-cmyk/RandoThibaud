import Phaser from 'phaser'
import { limb, make, poly, shade, rng, type G } from './util'

const ink = 0x1d2a3a

function marmot(g: G, alarm: boolean) {
  const body = 0x9a6b43
  g.fillStyle(0x000000, 0.15)
  g.fillEllipse(30, 66, 40, 6)
  g.fillStyle(shade(body, 0.85), 1)
  g.fillEllipse(14, 56, 16, 10) // queue
  g.fillStyle(body, 1)
  g.fillEllipse(30, alarm ? 44 : 48, 34, alarm ? 40 : 34)
  g.fillStyle(0xd9b48f, 1)
  g.fillEllipse(34, alarm ? 46 : 50, 18, alarm ? 28 : 22)
  // tête
  const hy = alarm ? 18 : 26
  g.fillStyle(body, 1)
  g.fillCircle(32, hy, 13)
  g.fillCircle(22, hy - 9, 4)
  g.fillCircle(40, hy - 10, 4)
  g.fillStyle(0xd9b48f, 1)
  g.fillEllipse(37, hy + 5, 14, 10)
  g.fillStyle(ink, 1)
  g.fillCircle(30, hy - 2, 2.5)
  g.fillCircle(39, hy - 2, 2.5)
  g.fillStyle(0x3b2a1e, 1)
  g.fillEllipse(37, hy + 2, 6, 4)
  g.fillStyle(0xffffff, 1)
  g.fillRect(35, hy + 6, 4, 5)
  // pattes
  g.fillStyle(shade(body, 0.8), 1)
  if (alarm) {
    g.fillEllipse(24, 34, 7, 12)
    g.fillEllipse(42, 34, 7, 12)
  } else {
    g.fillEllipse(36, 50, 8, 8)
  }
  g.fillEllipse(26, 64, 10, 6)
  g.fillEllipse(38, 64, 10, 6)
}

function ibex(g: G, angry: boolean) {
  const fur = 0x8b7355
  g.fillStyle(0x000000, 0.15)
  g.fillEllipse(70, 150, 100, 10)
  // pattes
  for (const [x, c] of [
    [44, 0.8],
    [56, 1],
    [92, 0.8],
    [104, 1],
  ] as const) {
    limb(g, x, 100, x > 80 ? -3 : 3, 44, 9, shade(fur, c))
    g.fillStyle(0x2b2118, 1)
    g.fillRect(x - 5, 142, 10, 6)
  }
  // corps
  g.fillStyle(fur, 1)
  g.fillEllipse(74, 92, 82, 46)
  g.fillStyle(shade(fur, 1.2), 1)
  g.fillEllipse(74, 104, 60, 18)
  g.fillStyle(shade(fur, 0.6), 1)
  g.fillEllipse(34, 82, 10, 12)
  // cou + tête
  g.fillStyle(fur, 1)
  poly(g, [96, 74, 118, 44, 132, 54, 116, 96], fur)
  g.fillEllipse(128, 56, 26, 22)
  poly(g, [128, 48, 150, 62, 140, 72, 124, 64], shade(fur, 1.1))
  // barbiche
  poly(g, [134, 68, 140, 68, 136, 84], 0x4a3b2a)
  // œil
  g.fillStyle(angry ? 0xffd166 : 0xffffff, 1)
  g.fillEllipse(128, 52, 9, 7)
  g.fillStyle(ink, 1)
  g.fillRect(126, 51, 6, 3)
  if (angry) {
    g.lineStyle(3, ink, 1)
    g.lineBetween(122, 44, 134, 48)
  }
  // cornes énormes
  g.lineStyle(9, 0xb8a07a, 1)
  g.beginPath()
  g.arc(108, 54, 30, -0.1, -Math.PI * 0.95, true)
  g.strokePath()
  g.lineStyle(2, 0x7d6a4c, 1)
  for (let a = -0.3; a > -Math.PI * 0.9; a -= 0.22) {
    const x1 = 108 + Math.cos(a) * 26
    const y1 = 54 + Math.sin(a) * 26
    const x2 = 108 + Math.cos(a) * 34
    const y2 = 54 + Math.sin(a) * 34
    g.lineBetween(x1, y1, x2, y2)
  }
  g.fillStyle(fur, 1)
  g.fillEllipse(119, 44, 8, 6)
}

function guardian(g: G, talking: boolean) {
  const cx = 70
  g.fillStyle(0x000000, 0.15)
  g.fillEllipse(cx, 194, 80, 10)
  // jambes (culotte de cuir)
  g.fillStyle(0x6b4423, 1)
  g.fillRoundedRect(cx - 26, 130, 24, 40, 6)
  g.fillRoundedRect(cx + 2, 130, 24, 40, 6)
  g.fillStyle(0xf2f2f2, 1)
  g.fillRect(cx - 24, 168, 20, 16)
  g.fillRect(cx + 4, 168, 20, 16)
  g.fillStyle(0x3b2a1e, 1)
  g.fillRoundedRect(cx - 28, 182, 28, 10, 4)
  g.fillRoundedRect(cx + 2, 182, 28, 10, 4)
  // ventre + chemise edelweiss bleue
  g.fillStyle(0x2f5d9e, 1)
  g.fillEllipse(cx, 104, 84, 74)
  g.fillStyle(0xffffff, 0.85)
  const r = rng(7)
  for (let i = 0; i < 26; i++) {
    const x = cx - 34 + r() * 68
    const y = 76 + r() * 54
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2
      g.fillCircle(x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6, 1.6)
    }
  }
  // bretelles
  g.fillStyle(0x6b4423, 1)
  g.fillRect(cx - 22, 70, 7, 64)
  g.fillRect(cx + 15, 70, 7, 64)
  g.fillRect(cx - 22, 96, 44, 7)
  // bras
  limb(g, cx - 38, 84, talking ? 140 : 10, 38, 16, 0x2f5d9e)
  limb(g, cx + 38, 84, talking ? -30 : -10, 38, 16, 0x2f5d9e)
  // tête
  g.fillStyle(0xf0b98a, 1)
  g.fillCircle(cx, 48, 26)
  g.fillStyle(0xe8a273, 1)
  g.fillEllipse(cx + 2, 54, 18, 14)
  // yeux + sourcils broussailleux
  g.fillStyle(ink, 1)
  g.fillCircle(cx - 9, 42, 3)
  g.fillCircle(cx + 10, 42, 3)
  g.fillStyle(0xeeeeee, 1)
  g.fillEllipse(cx - 10, 35, 16, 6)
  g.fillEllipse(cx + 11, 35, 16, 6)
  // moustache gigantesque
  g.fillStyle(0xf5f5f5, 1)
  g.fillEllipse(cx - 14, 62, 30, 12)
  g.fillEllipse(cx + 14, 62, 30, 12)
  g.fillEllipse(cx - 30, 58, 14, 8)
  g.fillEllipse(cx + 30, 58, 14, 8)
  g.fillStyle(0xd8d8d8, 1)
  g.fillEllipse(cx, 66, 14, 8)
  if (talking) {
    g.fillStyle(0x7a1f1f, 1)
    g.fillEllipse(cx, 72, 12, 8)
  }
  // chapeau de feutre + plume
  g.fillStyle(0x3d5a3d, 1)
  g.fillEllipse(cx, 26, 70, 12)
  g.fillRoundedRect(cx - 22, 4, 44, 24, 8)
  g.fillStyle(0xd62828, 1)
  g.fillRect(cx - 22, 20, 44, 5)
  g.lineStyle(3, 0x8d6e63, 1)
  g.lineBetween(cx + 18, 22, cx + 34, -2)
  g.fillStyle(0xbdbdbd, 1)
  g.fillEllipse(cx + 28, 8, 6, 18)
}

function kid(g: G, variant: number) {
  const skins = [0xf1c27d, 0xc68642, 0xf7d2b6, 0x8d5524]
  const hairs = [0x2b1d0e, 0xe0b04f, 0x6b3a1e, 0x111111]
  const caps = [0xe63946, 0x457b9d, 0x2a9d8f, 0xf4a261]
  const cx = 40
  g.fillStyle(skins[variant % 4], 1)
  g.fillCircle(cx, 44, 24)
  g.fillStyle(hairs[variant % 4], 1)
  g.slice(cx, 44, 25, Math.PI - 0.2, 0.2, false)
  g.fillPath()
  if (variant % 2 === 0) {
    g.fillStyle(caps[variant % 4], 1)
    g.slice(cx, 38, 25, Math.PI, 0, false)
    g.fillPath()
    g.fillRoundedRect(cx, 32, 34, 8, 4)
  }
  g.fillStyle(ink, 1)
  g.fillCircle(cx - 8, 44, 3)
  g.fillCircle(cx + 8, 44, 3)
  g.lineStyle(2.5, ink, 1)
  g.lineBetween(cx - 13, 36, cx - 4, 39)
  g.lineBetween(cx + 13, 36, cx + 4, 39)
  g.fillStyle(0x7a1f1f, 1)
  g.fillEllipse(cx, 57, 14, 11)
  g.fillStyle(0xffffff, 1)
  g.fillRect(cx - 5, 52, 10, 3)
}

function sapin(g: G, snowy: boolean, w: number, h: number) {
  const cx = w / 2
  g.fillStyle(0x5d4037, 1)
  g.fillRect(cx - 7, h - 26, 14, 26)
  const greens = [0x1f5e3b, 0x24704a, 0x2d8256]
  const layers = 4
  for (let i = 0; i < layers; i++) {
    const top = (i * (h - 30)) / (layers + 0.6)
    const bot = top + (h - 30) / layers + 30
    const half = ((i + 1) / layers) * (w / 2 - 4)
    poly(g, [cx, top, cx + half, bot, cx - half, bot], greens[i % 3])
    poly(g, [cx, top, cx + half, bot, cx, bot], shade(greens[i % 3], 0.8))
    if (snowy) {
      poly(g, [cx, top, cx + half * 0.45, top + (bot - top) * 0.45, cx + half * 0.15, top + (bot - top) * 0.38, cx - half * 0.2, top + (bot - top) * 0.48, cx - half * 0.45, top + (bot - top) * 0.45], 0xf7fbff)
      g.fillStyle(0xf7fbff, 1)
      g.fillEllipse(cx + half * 0.6, bot - 4, half * 0.7, 7)
      g.fillEllipse(cx - half * 0.6, bot - 4, half * 0.6, 7)
    }
  }
}

function chalet(g: G) {
  // 300 x 260
  const wood = 0xa0612e
  g.fillStyle(0x7f8c8d, 1)
  g.fillRect(30, 200, 240, 56)
  g.lineStyle(2, 0x5d6d6e, 1)
  for (let y = 210; y < 256; y += 14) g.lineBetween(30, y, 270, y)
  g.fillStyle(wood, 1)
  g.fillRect(40, 100, 220, 104)
  g.lineStyle(2, shade(wood, 0.75), 1)
  for (let y = 110; y < 204; y += 12) g.lineBetween(40, y, 260, y)
  // toit
  poly(g, [0, 112, 150, 20, 300, 112, 288, 122, 150, 36, 12, 122], 0x5a2e1a)
  poly(g, [16, 110, 150, 34, 284, 110], shade(wood, 1.1))
  g.lineStyle(2, shade(wood, 0.8), 1)
  for (let x = 40; x < 270; x += 16) g.lineBetween(x, 110 - Math.abs(150 - x) * -0 - 0, 150, 34)
  poly(g, [16, 110, 150, 34, 284, 110], shade(wood, 1.1), 0.6)
  // fenêtres + volets + géraniums
  for (const x of [72, 196]) {
    g.fillStyle(0xfff3c4, 1)
    g.fillRect(x - 18, 130, 36, 36)
    g.lineStyle(3, 0x5a2e1a, 1)
    g.strokeRect(x - 18, 130, 36, 36)
    g.lineBetween(x, 130, x, 166)
    g.lineBetween(x - 18, 148, x + 18, 148)
    g.fillStyle(0x2e7d32, 1)
    g.fillRect(x - 30, 130, 10, 36)
    g.fillRect(x + 20, 130, 10, 36)
    g.fillStyle(0x6b3a1e, 1)
    g.fillRect(x - 22, 168, 44, 10)
    for (let i = 0; i < 6; i++) {
      g.fillStyle(i % 2 ? 0xe63946 : 0xff4d6d, 1)
      g.fillCircle(x - 18 + i * 7, 166, 5)
    }
  }
  // porte
  g.fillStyle(0x5a2e1a, 1)
  g.fillRoundedRect(134, 150, 34, 54, { tl: 14, tr: 14, bl: 0, br: 0 })
  // drapeau suisse sous le toit
  g.fillStyle(0xd62828, 1)
  g.fillRect(138, 66, 24, 24)
  g.fillStyle(0xffffff, 1)
  g.fillRect(147, 70, 6, 16)
  g.fillRect(142, 75, 16, 6)
}

function swissFlag(g: G, s: number) {
  g.fillStyle(0xd62828, 1)
  g.fillRect(0, 0, s, s)
  g.fillStyle(0xffffff, 1)
  g.fillRect(s * 0.4, s * 0.2, s * 0.2, s * 0.6)
  g.fillRect(s * 0.2, s * 0.4, s * 0.6, s * 0.2)
}

export function buildProps(scene: Phaser.Scene) {
  make(scene, 'marmot', 60, 70, (g) => marmot(g, false))
  make(scene, 'marmot_alarm', 60, 70, (g) => marmot(g, true))
  make(scene, 'ibex', 160, 156, (g) => ibex(g, false))
  make(scene, 'ibex_angry', 160, 156, (g) => ibex(g, true))
  make(scene, 'guardian', 140, 200, (g) => guardian(g, false))
  make(scene, 'guardian_talk', 140, 200, (g) => guardian(g, true))
  for (let i = 0; i < 4; i++) make(scene, `kid${i}`, 80, 80, (g) => kid(g, i))
  make(scene, 'sapin', 120, 200, (g) => sapin(g, false, 120, 200))
  make(scene, 'sapinSnow', 120, 200, (g) => sapin(g, true, 120, 200))
  make(scene, 'sapinSmall', 70, 110, (g) => sapin(g, true, 70, 110))
  make(scene, 'chalet', 300, 260, chalet)
  make(scene, 'flag', 40, 40, (g) => swissFlag(g, 40))
  make(scene, 'rock', 80, 64, (g) => {
    poly(g, [6, 60, 14, 22, 36, 6, 62, 12, 76, 40, 74, 60], 0x8d939b)
    poly(g, [36, 6, 62, 12, 76, 40, 74, 60, 50, 60, 44, 30], 0x6f757d)
    poly(g, [14, 22, 36, 6, 30, 26], 0xb0b6bd)
    g.fillStyle(0x6ab04c, 1)
    g.fillEllipse(24, 58, 20, 6)
  })
  make(scene, 'boulder', 64, 64, (g) => {
    g.fillStyle(0x7b8188, 1)
    g.fillCircle(32, 32, 28)
    g.fillStyle(0x9aa0a7, 1)
    g.fillCircle(26, 24, 16)
    g.fillStyle(0x5f656c, 1)
    g.fillCircle(42, 42, 8)
    g.fillCircle(20, 44, 4)
  })
  make(scene, 'plank', 70, 20, (g) => {
    g.fillStyle(0xc8894f, 1)
    g.fillRoundedRect(0, 2, 70, 16, 3)
    g.lineStyle(2, 0x8e5a2f, 1)
    g.lineBetween(4, 8, 40, 8)
    g.lineBetween(30, 13, 66, 13)
    g.fillStyle(0x5a3a1e, 1)
    g.fillCircle(50, 8, 2)
  })
  make(scene, 'bridge', 64, 24, (g) => {
    g.fillStyle(0xc8894f, 1)
    g.fillRect(0, 4, 64, 14)
    g.lineStyle(2, 0x8e5a2f, 1)
    for (let x = 0; x <= 64; x += 16) g.lineBetween(x, 4, x, 18)
    g.fillStyle(0x8e5a2f, 1)
    g.fillRect(0, 18, 64, 4)
  })
  make(scene, 'ladder', 50, 220, (g) => {
    g.fillStyle(0xc8894f, 1)
    g.fillRect(4, 0, 8, 220)
    g.fillRect(38, 0, 8, 220)
    for (let y = 12; y < 220; y += 26) g.fillRect(4, y, 42, 7)
  })
  make(scene, 'edelweiss', 48, 48, (g) => {
    g.fillStyle(0xffffff, 0.25)
    g.fillCircle(24, 24, 23)
    g.fillStyle(0x2e7d32, 1)
    g.fillRect(22, 30, 4, 18)
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2
      g.fillStyle(0xf8f8f0, 1)
      g.fillEllipse(24 + Math.cos(a) * 11, 22 + Math.sin(a) * 11, 10, 10)
      g.fillStyle(0xd9e4d0, 1)
      g.fillCircle(24 + Math.cos(a) * 14, 22 + Math.sin(a) * 14, 2.5)
    }
    g.fillStyle(0xf4d35e, 1)
    g.fillCircle(24, 22, 6)
    g.fillStyle(0xe0b13a, 1)
    g.fillCircle(22, 21, 2)
    g.fillCircle(26, 24, 2)
  })
  make(scene, 'choco', 52, 30, (g) => {
    g.fillStyle(0x5a2e1a, 1)
    g.fillRoundedRect(0, 5, 30, 20, 3)
    g.lineStyle(2, 0x3b1d0e, 1)
    g.lineBetween(10, 5, 10, 25)
    g.lineBetween(20, 5, 20, 25)
    g.lineBetween(0, 15, 30, 15)
    g.fillStyle(0xd8c06a, 1)
    g.fillRect(26, 3, 6, 24)
    g.fillStyle(0x6a1b9a, 1)
    g.fillRoundedRect(30, 2, 22, 26, 3)
    g.fillStyle(0xf4d35e, 1)
    g.fillRect(34, 11, 14, 3)
    g.fillRect(34, 17, 10, 2)
  })
  make(scene, 'cheese', 50, 40, (g) => {
    poly(g, [2, 36, 48, 36, 48, 14, 2, 30], 0xf6c945)
    poly(g, [2, 30, 48, 14, 36, 6], 0xffe082)
    g.fillStyle(0xe0a800, 1)
    g.fillCircle(16, 30, 3)
    g.fillCircle(34, 26, 4)
    g.fillCircle(42, 32, 2)
  })
  make(scene, 'puff', 24, 24, (g) => {
    g.fillStyle(0xffffff, 1)
    g.fillCircle(12, 12, 11)
  })
  make(scene, 'dust', 16, 16, (g) => {
    g.fillStyle(0xd7c4a3, 1)
    g.fillCircle(8, 8, 7)
  })
  make(scene, 'spark', 16, 16, (g) => {
    poly(g, [8, 0, 10, 6, 16, 8, 10, 10, 8, 16, 6, 10, 0, 8, 6, 6], 0xffffff)
  })
  make(scene, 'confetti', 10, 6, (g) => {
    g.fillStyle(0xffffff, 1)
    g.fillRect(0, 0, 10, 6)
  })
  make(scene, 'ramp', 160, 70, (g) => {
    poly(g, [0, 70, 160, 70, 160, 8, 140, 0], 0xeaf4ff)
    poly(g, [0, 70, 160, 70, 160, 50], 0xcfe2f3)
    g.fillStyle(0xd62828, 1)
    g.fillRect(150, 0, 10, 10)
  })
  make(scene, 'snowman', 70, 110, (g) => {
    g.fillStyle(0xffffff, 1)
    g.fillCircle(35, 82, 26)
    g.fillCircle(35, 44, 19)
    g.fillCircle(35, 16, 14)
    g.fillStyle(ink, 1)
    g.fillCircle(31, 13, 2)
    g.fillCircle(41, 13, 2)
    poly(g, [38, 18, 54, 21, 38, 23], 0xf77f00)
    g.fillStyle(0xd62828, 1)
    g.fillRect(20, 28, 32, 6)
    g.fillRect(40, 28, 7, 20)
  })
  make(scene, 'finish', 200, 200, (g) => {
    g.fillStyle(0x555555, 1)
    g.fillRect(10, 0, 8, 200)
    g.fillRect(182, 0, 8, 200)
    for (let x = 0; x < 9; x++)
      for (let y = 0; y < 3; y++) {
        g.fillStyle((x + y) % 2 ? 0x111111 : 0xffffff, 1)
        g.fillRect(18 + x * 18, 10 + y * 14, 18, 14)
      }
  })
  make(scene, 'cross', 90, 160, (g) => {
    g.fillStyle(0xc8894f, 1)
    g.fillRect(38, 0, 14, 160)
    g.fillRect(8, 30, 74, 14)
    g.fillStyle(0x8e5a2f, 1)
    g.fillRect(48, 0, 4, 160)
  })
  make(scene, 'crate', 64, 64, (g) => {
    g.fillStyle(0xc8894f, 1)
    g.fillRect(0, 0, 64, 64)
    g.lineStyle(4, 0x8e5a2f, 1)
    g.strokeRect(2, 2, 60, 60)
    g.lineBetween(4, 4, 60, 60)
  })
  make(scene, 'bubble', 40, 40, (g) => {
    g.fillStyle(0xffffff, 1)
    g.fillCircle(20, 20, 18)
  })
}

export function buildTiles(scene: Phaser.Scene) {
  make(scene, 'ground_grass', 64, 160, (g) => {
    g.fillStyle(0x8a5a3b, 1)
    g.fillRect(0, 0, 64, 160)
    g.fillStyle(0x7a4e33, 1)
    g.fillCircle(14, 50, 6)
    g.fillCircle(44, 90, 8)
    g.fillCircle(24, 130, 5)
    g.fillStyle(0x9aa0a7, 1)
    g.fillEllipse(50, 40, 12, 8)
    g.fillEllipse(12, 100, 10, 7)
    g.fillStyle(0x4a8a35, 1)
    g.fillRect(0, 0, 64, 20)
    g.fillStyle(0x6ab04c, 1)
    g.fillRect(0, 0, 64, 14)
    for (let x = 0; x < 64; x += 8) poly(g, [x, 14, x + 4, 22, x + 8, 14], 0x4a8a35)
    g.fillStyle(0x8fd16a, 1)
    g.fillRect(0, 0, 64, 4)
  })
  make(scene, 'ground_snow', 64, 160, (g) => {
    g.fillStyle(0x6f757d, 1)
    g.fillRect(0, 0, 64, 160)
    g.fillStyle(0x5d636b, 1)
    g.fillCircle(16, 60, 9)
    g.fillCircle(48, 110, 11)
    g.fillStyle(0x8d939b, 1)
    g.fillEllipse(44, 52, 16, 10)
    g.fillStyle(0xdfeaf5, 1)
    g.fillRect(0, 0, 64, 24)
    g.fillStyle(0xffffff, 1)
    g.fillRect(0, 0, 64, 16)
    for (let x = 0; x < 64; x += 16) g.fillCircle(x + 8, 20, 7)
  })
  make(scene, 'ground_wood', 64, 160, (g) => {
    g.fillStyle(0x8e5a2f, 1)
    g.fillRect(0, 0, 64, 160)
    g.lineStyle(3, 0x6b3a1e, 1)
    for (let y = 0; y < 160; y += 20) g.lineBetween(0, y, 64, y)
    g.lineBetween(32, 0, 32, 20)
    g.lineBetween(10, 20, 10, 40)
  })
  make(scene, 'ledge', 64, 28, (g) => {
    g.fillStyle(0x7b8188, 1)
    g.fillRoundedRect(0, 4, 64, 24, 6)
    g.fillStyle(0x9aa0a7, 1)
    g.fillRect(0, 4, 64, 8)
    g.fillStyle(0x6ab04c, 1)
    g.fillRect(0, 0, 64, 6)
  })
  make(scene, 'ledge_wood', 64, 28, (g) => {
    g.fillStyle(0x6b3a1e, 1)
    g.fillRect(0, 0, 64, 22)
    g.fillStyle(0x8e5a2f, 1)
    g.fillRect(0, 0, 64, 8)
    g.lineStyle(2, 0x4a2612, 1)
    g.lineBetween(0, 22, 64, 22)
    g.fillStyle(0x4a2612, 1)
    g.fillRect(28, 22, 8, 6)
  })
  make(scene, 'ledge_snow', 64, 28, (g) => {
    g.fillStyle(0x7b8188, 1)
    g.fillRoundedRect(0, 4, 64, 24, 6)
    g.fillStyle(0xffffff, 1)
    g.fillRoundedRect(0, 0, 64, 10, 4)
  })
  make(scene, 'sign', 120, 130, (g) => {
    g.fillStyle(0x6b3a1e, 1)
    g.fillRect(54, 30, 10, 100)
    g.fillStyle(0xf4b942, 1)
    poly(g, [4, 14, 100, 14, 118, 36, 100, 58, 4, 58], 0xf4b942)
    g.lineStyle(3, 0x1d2a3a, 1)
    g.strokeRect(4, 14, 96, 44)
  })
  make(scene, 'warn', 90, 120, (g) => {
    g.fillStyle(0x6b6b6b, 1)
    g.fillRect(40, 60, 8, 60)
    poly(g, [44, 4, 86, 70, 2, 70], 0xd62828)
    poly(g, [44, 16, 74, 64, 14, 64], 0xffffff)
    g.fillStyle(0x1d2a3a, 1)
    g.fillCircle(38, 52, 7)
    g.fillCircle(50, 44, 5)
    g.fillCircle(46, 32, 4)
  })
  make(scene, 'prompt', 52, 52, (g) => {
    g.fillStyle(0x1d2a3a, 0.9)
    g.fillRoundedRect(0, 0, 52, 52, 14)
    g.lineStyle(3, 0xf4b942, 1)
    g.strokeRoundedRect(2, 2, 48, 48, 12)
  })
}
