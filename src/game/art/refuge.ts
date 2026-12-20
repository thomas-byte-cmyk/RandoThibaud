import { poly, rng, shade, type G } from './util'

/** Dessine le refuge (560 x 460, sol à y=450) selon les améliorations faites. */
export function drawRefuge(g: G, has: (id: string) => boolean, name = '') {
  const r = rng(42)
  const facade = has('facade')
  const wood = facade ? 0xb5743a : 0x8a7f72
  const woodD = shade(wood, 0.72)
  // soubassement en pierre
  g.fillStyle(has('cheminee') ? 0x8d939b : 0x7a7f86, 1)
  g.fillRect(70, 360, 420, 90)
  g.lineStyle(2, 0x5d636b, 1)
  for (let y = 372; y < 450; y += 16) g.lineBetween(70, y, 490, y)
  for (let y = 360, k = 0; y < 450; y += 16, k++) for (let x = 70 + (k % 2) * 24; x < 490; x += 48) g.lineBetween(x, y, x, y + 16)
  // murs en planches
  g.fillStyle(wood, 1)
  g.fillRect(84, 200, 392, 164)
  g.lineStyle(2, woodD, 1)
  for (let y = 212; y < 364; y += 14) g.lineBetween(84, y, 476, y)
  if (!facade) {
    // planches manquantes et taches
    g.fillStyle(0x2b2b2b, 1)
    g.fillRect(120, 254, 46, 12)
    g.fillRect(380, 296, 60, 12)
    g.fillRect(300, 226, 30, 12)
    g.fillStyle(0x5d6e4a, 0.5)
    for (let i = 0; i < 8; i++) g.fillCircle(90 + r() * 380, 210 + r() * 150, 6 + r() * 10)
  } else {
    // poutres décoratives
    g.fillStyle(shade(wood, 0.6), 1)
    g.fillRect(84, 200, 10, 164)
    g.fillRect(466, 200, 10, 164)
    g.fillRect(84, 280, 392, 8)
  }

  // toit
  const roofOk = has('toit2')
  const roofC = roofOk ? 0x7a3b22 : 0x5b4a3d
  poly(g, [30, 214, 280, 40, 530, 214, 512, 226, 280, 62, 48, 226], shade(roofC, 0.8))
  poly(g, [60, 204, 280, 56, 500, 204], has('toit1') || roofOk ? shade(wood, 1.05) : 0x7a7064)
  poly(g, [30, 214, 280, 40, 280, 62, 48, 226], roofC)
  poly(g, [530, 214, 280, 40, 280, 62, 512, 226], shade(roofC, 0.9))
  if (roofOk) {
    g.lineStyle(2, shade(roofC, 0.7), 1)
    for (let t = 0.1; t < 1; t += 0.1) {
      g.lineBetween(30 + 250 * t, 214 - 174 * t, 48 + 232 * t, 226 - 164 * t)
      g.lineBetween(530 - 250 * t, 214 - 174 * t, 512 - 232 * t, 226 - 164 * t)
    }
    // neige sur le faîte
    g.fillStyle(0xffffff, 0.95)
    g.fillEllipse(280, 48, 60, 14)
  } else if (!has('toit1')) {
    // trous dans le toit
    g.fillStyle(0x1d1d1d, 1)
    poly(g, [120, 170, 170, 130, 190, 150, 140, 186], 0x1d1d1d)
    poly(g, [350, 110, 400, 150, 380, 166, 334, 126], 0x1d1d1d)
    g.lineStyle(4, 0x6b4a2e, 1)
    g.lineBetween(126, 176, 182, 136)
    g.lineBetween(342, 118, 392, 160)
  } else {
    // rustines
    for (const [x, y] of [[150, 160], [366, 136]]) {
      g.fillStyle(0xc8894f, 1)
      g.fillRect(x - 24, y - 10, 48, 20)
      g.lineStyle(2, 0x8e5a2f, 1)
      g.strokeRect(x - 24, y - 10, 48, 20)
    }
  }
  // pignon : fenêtre ronde
  g.fillStyle(has('fenetres') ? 0xfff3c4 : 0x2b2b2b, 1)
  g.fillCircle(280, 150, 22)
  g.lineStyle(5, 0x5a2e1a, 1)
  g.strokeCircle(280, 150, 22)

  // cheminée
  if (has('cheminee')) {
    g.fillStyle(0x7f8c8d, 1)
    g.fillRect(380, 60, 36, 80)
    g.fillStyle(0x5d6d6e, 1)
    g.fillRect(374, 56, 48, 10)
    g.lineStyle(2, 0x5d636b, 1)
    for (let y = 74; y < 140; y += 12) g.lineBetween(380, y, 416, y)
  } else {
    g.fillStyle(0x7a7f86, 1)
    g.fillRect(386, 110, 26, 24)
    g.fillCircle(392, 108, 7)
  }

  // fenêtres
  for (const x of [150, 410]) {
    if (has('fenetres')) {
      g.fillStyle(0xfff3c4, 1)
      g.fillRect(x - 28, 230, 56, 56)
      g.lineStyle(4, 0x5a2e1a, 1)
      g.strokeRect(x - 28, 230, 56, 56)
      g.lineBetween(x, 230, x, 286)
      g.lineBetween(x - 28, 258, x + 28, 258)
      g.fillStyle(0xffffff, 0.6)
      g.fillRect(x - 24, 234, 10, 20)
    } else {
      g.fillStyle(0x222222, 1)
      g.fillRect(x - 28, 230, 56, 56)
      g.lineStyle(7, 0x9a8b78, 1)
      g.lineBetween(x - 32, 236, x + 32, 280)
      g.lineBetween(x - 32, 276, x + 30, 240)
    }
    if (has('volets')) {
      for (const s of [-1, 1]) {
        const vx = x + s * 44
        g.fillStyle(0x2e7d32, 1)
        g.fillRect(vx - 14, 228, 28, 60)
        g.fillStyle(0xd62828, 1)
        poly(g, [vx - 10, 232, vx + 10, 232, vx - 10, 284], 0xd62828)
        poly(g, [vx + 10, 232, vx + 10, 284, vx - 10, 284], 0xf2f2f2)
      }
    }
  }

  // porte
  if (has('porte')) {
    g.fillStyle(0x5a2e1a, 1)
    g.fillRoundedRect(248, 290, 64, 74, { tl: 24, tr: 24, bl: 0, br: 0 })
    g.lineStyle(2, 0x3b1d0e, 1)
    for (let x = 262; x < 312; x += 14) g.lineBetween(x, 296, x, 364)
    g.fillStyle(0xf4b942, 1)
    g.fillCircle(300, 330, 4)
    g.fillStyle(0xc8894f, 1)
    poly(g, [260, 316, 300, 316, 300, 322, 260, 322], 0xc8894f)
  } else {
    g.fillStyle(0x151515, 1)
    g.fillRoundedRect(248, 290, 64, 74, { tl: 24, tr: 24, bl: 0, br: 0 })
    poly(g, [250, 300, 280, 292, 290, 364, 256, 366], 0x7d7266)
  }

  // balcon
  if (has('balcon')) {
    g.fillStyle(0x8e5a2f, 1)
    g.fillRect(110, 196, 340, 10)
    g.fillRect(110, 176, 340, 6)
    for (let x = 114; x < 450; x += 16) {
      g.fillStyle(0xa0612e, 1)
      g.fillRect(x, 182, 10, 16)
    }
    g.fillStyle(0x6b3a1e, 1)
    g.fillRect(120, 164, 320, 12)
    for (let i = 0; i < 26; i++) {
      g.fillStyle(i % 3 ? 0xe63946 : 0xff7096, 1)
      g.fillCircle(126 + i * 12, 162 - (i % 2) * 3, 6)
      g.fillStyle(0x2e7d32, 1)
      g.fillCircle(130 + i * 12, 168, 3)
    }
  }

  // enseigne
  if (has('enseigne')) {
    g.fillStyle(0x5a2e1a, 1)
    g.fillRoundedRect(180, 300 - 90 - 4, 200, 34, 8)
    g.fillStyle(0xc8894f, 1)
    g.fillRoundedRect(184, 300 - 90, 192, 26, 6)
    void name
  }

  // terrasse
  if (has('terrasse')) {
    g.fillStyle(0xa0612e, 1)
    g.fillRect(40, 440, 480, 14)
    g.fillStyle(0x8e5a2f, 1)
    for (let x = 44; x < 520; x += 40) g.fillRect(x, 454, 8, 10)
    g.lineStyle(2, 0x6b3a1e, 1)
    for (let x = 40; x < 520; x += 24) g.lineBetween(x, 440, x, 454)
    // table + bancs
    g.fillStyle(0x8e5a2f, 1)
    g.fillRect(70, 396, 90, 10)
    g.fillRect(78, 406, 8, 34)
    g.fillRect(144, 406, 8, 34)
    g.fillRect(60, 420, 110, 6)
    g.fillStyle(0xd62828, 1)
    g.fillRect(70, 392, 90, 5)
  } else {
    // herbes folles
    for (let i = 0; i < 22; i++) {
      const x = 40 + r() * 480
      poly(g, [x, 452, x + 4, 420 - r() * 20, x + 8, 452], 0x6a8f3c)
    }
  }

  // fontaine
  if (has('fontaine')) {
    g.fillStyle(0x8e5a2f, 1)
    g.fillRoundedRect(436, 400, 90, 44, 8)
    g.fillStyle(0x6ec6e6, 1)
    g.fillRect(442, 404, 78, 12)
    g.fillStyle(0x6b3a1e, 1)
    g.fillRect(500, 350, 12, 56)
    g.fillRect(490, 352, 30, 8)
    g.lineStyle(3, 0x6ec6e6, 1)
    g.lineBetween(492, 360, 490, 404)
  }

  // lanternes / guirlande
  if (has('lanternes')) {
    g.lineStyle(2, 0x333333, 1)
    for (let i = 0; i < 9; i++) {
      const x1 = 84 + i * 43.5
      const x2 = x1 + 43.5
      g.lineBetween(x1, 214 + Math.sin(i) * 2, x2, 214 + Math.sin(i + 1) * 2)
      g.fillStyle([0xf4b942, 0xe63946, 0x2a9d8f, 0xffffff][i % 4], 1)
      g.fillCircle(x2, 220, 6)
    }
  }

  // drapeau
  if (has('drapeau')) {
    g.fillStyle(0xdddddd, 1)
    g.fillRect(540, 120, 6, 330)
    g.fillStyle(0xd62828, 1)
    g.fillRect(546, 124, 54, 54)
    g.fillStyle(0xffffff, 1)
    g.fillRect(567, 133, 12, 36)
    g.fillRect(555, 145, 36, 12)
  }
}

export const REFUGE_W = 620
export const REFUGE_H = 470
