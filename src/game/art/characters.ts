import Phaser from 'phaser'
import { limb, make, poly, shade, type G } from './util'

export interface Pose {
  legF: number
  legB: number
  armF: number
  armB: number
  bob?: number
  crouch?: number
  eyes?: 'open' | 'closed' | 'x' | 'wide' | 'tired'
  mouth?: 'smile' | 'open' | 'o' | 'flat' | 'grin' | 'sad'
  skis?: boolean
  poles?: boolean
  tool?: 'hammer' | 'whistle' | 'none'
  tilt?: number
}

export interface Look {
  skin: number
  hair: number
  top: number
  topDark: number
  pants: number
  boots: number
  isT: boolean
  pattern?: 'check' | 'zip' | 'overall' | 'edel' | 'stripe' | 'puffer' | 'dirndl' | 'hoodie' | 'shirt' | 'tank' | 'blazer'
  hat?: 'beanie' | 'cap' | 'felt' | 'headband' | 'bob' | 'none'
  glasses?: 'sun' | 'round'
  shorts?: boolean
  bareArms?: boolean
  shoeAccent?: number
  pack?: number
  hatColor?: number
  skirt?: number
  accent?: number
}

const T_BASE = { skin: 0xf0c08a, hair: 0x5b3a1e, boots: 0x4a3020, isT: true }
const M_BASE = { skin: 0xf7d2b6, hair: 0x4a2c1a, boots: 0x6d4c41, isT: false, pack: 0x4a4f58 }

export const OUTFITS: Record<string, { who: 'thibaud' | 'marion'; nom: string; desc: string; look: Look }> = {
  sommet_t: { who: 'thibaud', nom: 'Tenue du sommet', desc: 'Le bob, les lunettes, la chemise grise. La tenue des grands jours (et des photos).', look: { ...T_BASE, top: 0x8d939b, topDark: 0x5f656d, pants: 0x4a4e57, boots: 0x3a6ea5, shoeAccent: 0xffffff, pattern: 'shirt', hat: 'bob', hatColor: 0xc9a46b, glasses: 'sun', shorts: true } },
  carreaux: { who: 'thibaud', nom: 'Chemise de bûcheron', desc: 'Pour les jours de chantier. Elle sent la sciure.', look: { ...T_BASE, top: 0xc8382c, topDark: 0x7d1f18, pants: 0xa98657, pattern: 'check' } },
  salopette: { who: 'thibaud', nom: 'Salopette de charpentier', desc: 'Dix-sept poches. Il en connaît douze.', look: { ...T_BASE, top: 0xf2efe6, topDark: 0xcfc8b8, pants: 0x3d5a80, pattern: 'overall', hat: 'cap', hatColor: 0xf4b942 } },
  ski74: { who: 'thibaud', nom: 'Combinaison de ski 1974', desc: 'Prêtée par Ueli. Orange et marron. Personne ne l’a lavée depuis.', look: { ...T_BASE, top: 0xe76f51, topDark: 0x8e3b28, pants: 0x6b4423, pattern: 'stripe', hat: 'beanie', hatColor: 0x6b4423, accent: 0xf4b942 } },
  fete_t: { who: 'thibaud', nom: 'Chemise edelweiss', desc: 'La tenue de fête suisse. Avec bretelles.', look: { ...T_BASE, top: 0x2f5d9e, topDark: 0x1f3f6e, pants: 0x4a3020, pattern: 'edel', hat: 'felt', hatColor: 0x3d5a3d } },
  sommet_m: { who: 'marion', nom: 'Tenue du sommet', desc: 'Casquette blanche, lunettes rondes et sweat gris à touches roses.', look: { ...M_BASE, top: 0x9aa0a8, topDark: 0x6f757d, pants: 0x3d4049, boots: 0x8a8f99, shoeAccent: 0xf06292, accent: 0xf06292, pattern: 'hoodie', hat: 'cap', hatColor: 0xf7f7f7, glasses: 'round', shorts: true } },
  crossfit_m: { who: 'marion', nom: 'Tenue de crossfit', desc: 'Pour les WOD, les burpees et les marmottes qui trichent.', look: { ...M_BASE, top: 0x22262e, topDark: 0x111318, pants: 0x2d3142, boots: 0xf1f1f1, shoeAccent: 0xf06292, accent: 0xf06292, pattern: 'tank', bareArms: true } },
  bureau_m: { who: 'marion', nom: 'Tenue de bureau', desc: 'Celle du secrétariat de la concession. Aucun formulaire ne lui résiste.', look: { ...M_BASE, top: 0x1f2a44, topDark: 0x141c30, pants: 0x1f2a44, boots: 0x222222, pattern: 'blazer', accent: 0xffffff } },
  ski_m: { who: 'marion', nom: 'Doudoune de ski', desc: 'Chaude comme une salle de crossfit en juillet.', look: { ...M_BASE, top: 0xf1f5f9, topDark: 0xb8c4d0, pants: 0x1d3557, pattern: 'puffer', hat: 'beanie', hatColor: 0xf06292, accent: 0xf06292 } },
  fete_m: { who: 'marion', nom: 'Robe traditionnelle', desc: 'Le costume de fête du canton, cousu par Mme Rösli.', look: { ...M_BASE, top: 0xffffff, topDark: 0xdddddd, pants: 0xf4e9d8, pattern: 'dirndl', skirt: 0xb5232f, accent: 0x1d3557 } },
}
export const DEFAULT_OUTFIT = { thibaud: 'sommet_t', marion: 'sommet_m' } as const

export const CW = 112
export const CH = 136

function drawChar(g: G, L: Look, p: Pose) {
  const cx = 56
  const bob = (p.bob ?? 0) + (p.crouch ?? 0)
  const hipY = 96 + (p.crouch ?? 0)
  const legLen = 30 - (p.crouch ?? 0) * 0.4
  const ink = 0x1d2a3a

  // ombre au sol
  g.fillStyle(0x000000, 0.15)
  g.fillEllipse(cx, 130, 50, 8)

  // skis
  if (p.skis) {
    g.fillStyle(0x1d3557, 1)
    g.fillRoundedRect(cx - 44, 126, 92, 6, 3)
    g.lineStyle(6, 0x1d3557, 1)
    g.beginPath()
    g.arc(cx + 44, 120, 8, Math.PI * 0.5, 0, true)
    g.strokePath()
    g.fillStyle(0xe63946, 1)
    g.fillRect(cx - 30, 126, 14, 6)
  }

  // bras arrière
  const sh = { x: cx - 2, y: 64 + bob }
  const handB = limb(g, sh.x, sh.y, p.armB, 26, 10, L.bareArms ? shade(L.skin, 0.9) : L.topDark)
  g.fillStyle(shade(L.skin, 0.9), 1)
  g.fillCircle(handB.x, handB.y, 5.5)
  if (p.poles) {
    g.lineStyle(3, 0x555555, 1)
    g.lineBetween(handB.x, handB.y - 6, handB.x - 22, handB.y + 34)
  }

  // jambe arrière
  const footB = limb(g, cx - 4, hipY, p.legB, legLen, 12, L.shorts ? shade(L.skin, 0.88) : shade(L.pants, 0.78))
  if (L.shorts) limb(g, cx - 4, hipY, p.legB, legLen * 0.45, 14, shade(L.pants, 0.78))
  g.fillStyle(shade(L.boots, 0.8), 1)
  g.fillRoundedRect(footB.x - 6, footB.y - 3, 17, 9, 4)

  // sac à dos (Marion) / ceinture à outils (Thibaud)
  if (!L.isT) {
    const pk = L.pack ?? 0xe76f51
    g.fillStyle(pk, 1)
    g.fillRoundedRect(cx - 26, 58 + bob, 18, 34, 7)
    g.fillStyle(shade(pk, 0.8), 1)
    g.fillRoundedRect(cx - 28, 76 + bob, 12, 14, 4)
    g.fillStyle(L.accent ?? 0xf4a261, 1)
    g.fillRect(cx - 24, 62 + bob, 3, 26)
  } else {
    g.fillStyle(0x3d5a80, 1)
    g.fillRoundedRect(cx - 24, 54 + bob, 14, 30, 6)
  }

  // torse
  g.fillStyle(L.top, 1)
  g.fillRoundedRect(cx - 15, 56 + bob, 32, 44 - (p.crouch ?? 0) * 0.5, 10)
  const pat = L.pattern ?? (L.isT ? 'check' : 'zip')
  if (pat === 'check') {
    g.lineStyle(3, L.topDark, 0.55)
    for (let x = cx - 10; x < cx + 16; x += 8) g.lineBetween(x, 58 + bob, x, 98 + bob)
    for (let y = 62 + bob; y < 98 + bob; y += 8) g.lineBetween(cx - 14, y, cx + 16, y)
    poly(g, [cx - 4, 56 + bob, cx + 6, 56 + bob, cx + 1, 64 + bob], 0xffe0c0)
  } else if (pat === 'zip' || pat === 'puffer') {
    if (pat === 'puffer') {
      g.lineStyle(2, L.topDark, 1)
      for (let y = 64 + bob; y < 98 + bob; y += 9) g.lineBetween(cx - 14, y, cx + 16, y)
    }
    g.lineStyle(2, L.topDark, 1)
    g.lineBetween(cx + 6, 58 + bob, cx + 6, 98 + bob)
    g.fillStyle(L.topDark, 1)
    g.fillRoundedRect(cx - 10, 54 + bob, 24, 8, 4)
    if (!L.isT) {
      g.lineStyle(2, 0xf4b942, 1)
      g.lineBetween(cx + 2, 60 + bob, cx + 10, 76 + bob)
      g.fillStyle(0xf4b942, 1)
      g.fillRoundedRect(cx + 8, 75 + bob, 10, 6, 2)
    }
  } else if (pat === 'overall') {
    g.fillStyle(L.pants, 1)
    g.fillRoundedRect(cx - 13, 72 + bob, 28, 28, 6)
    g.fillRect(cx - 10, 58 + bob, 5, 16)
    g.fillRect(cx + 7, 58 + bob, 5, 16)
    g.fillStyle(0xf4b942, 1)
    g.fillCircle(cx - 7, 72 + bob, 2.5)
    g.fillCircle(cx + 10, 72 + bob, 2.5)
    g.fillStyle(0x2b4560, 1)
    g.fillRect(cx - 4, 78 + bob, 12, 9)
    g.fillStyle(0xf4b942, 1)
    g.fillRect(cx + 4, 74 + bob, 3, 8)
  } else if (pat === 'stripe') {
    g.fillStyle(L.accent ?? 0xf4b942, 1)
    g.fillRect(cx - 15, 70 + bob, 32, 6)
    g.fillStyle(L.topDark, 1)
    g.fillRect(cx - 15, 76 + bob, 32, 5)
    g.fillRoundedRect(cx - 10, 54 + bob, 24, 8, 4)
  } else if (pat === 'edel') {
    g.fillStyle(0xffffff, 0.85)
    for (const [x, y] of [[-9, 64], [5, 62], [-3, 76], [11, 74], [-10, 88], [4, 90]]) {
      for (let k = 0; k < 5; k++) {
        const an = (k / 5) * Math.PI * 2
        g.fillCircle(cx + x + Math.cos(an) * 2.4, y + bob + Math.sin(an) * 2.4, 1.4)
      }
    }
    g.fillStyle(0x6b4423, 1)
    g.fillRect(cx - 11, 56 + bob, 5, 40)
    g.fillRect(cx + 8, 56 + bob, 5, 40)
    g.fillRect(cx - 11, 70 + bob, 24, 4)
  } else if (pat === 'dirndl') {
    g.fillStyle(L.accent ?? 0x1d3557, 1)
    g.fillRoundedRect(cx - 13, 66 + bob, 28, 28, 6)
    g.lineStyle(1.5, 0xf4b942, 1)
    for (let y = 70 + bob; y < 90 + bob; y += 5) g.lineBetween(cx - 2, y, cx + 6, y + 3)
    g.fillStyle(0xffffff, 1)
    g.fillEllipse(cx + 2, 62 + bob, 26, 10)
  }
  if (pat === 'hoodie') {
    // capuche, cordons roses, poche
    g.fillStyle(L.topDark, 1)
    g.fillEllipse(cx - 4, 57 + bob, 30, 12)
    g.lineStyle(2, L.accent ?? 0xf06292, 1)
    g.lineBetween(cx + 4, 60 + bob, cx + 3, 72 + bob)
    g.lineBetween(cx + 9, 60 + bob, cx + 10, 71 + bob)
    g.fillStyle(L.topDark, 1)
    g.fillRoundedRect(cx - 8, 82 + bob, 24, 10, 4)
    g.fillStyle(L.accent ?? 0xf06292, 1)
    g.fillRect(cx - 15, 92 + bob, 32, 3)
  } else if (pat === 'shirt') {
    // col, boutons, poche de poitrine
    poly(g, [cx - 6, 56 + bob, cx + 2, 56 + bob, cx - 1, 64 + bob], L.topDark)
    poly(g, [cx + 2, 56 + bob, cx + 11, 56 + bob, cx + 5, 64 + bob], L.topDark)
    g.fillStyle(0xe8e8e8, 1)
    for (let y = 66 + bob; y < 96 + bob; y += 8) g.fillCircle(cx + 2, y, 1.4)
    g.lineStyle(2, L.topDark, 1)
    g.strokeRect(cx + 6, 66 + bob, 8, 8)
  } else if (pat === 'tank') {
    g.fillStyle(L.skin, 1)
    g.fillEllipse(cx + 1, 57 + bob, 22, 9)
    g.fillStyle(L.accent ?? 0xf06292, 1)
    g.fillRect(cx - 15, 74 + bob, 32, 3)
  } else if (pat === 'blazer') {
    poly(g, [cx - 6, 56 + bob, cx + 10, 56 + bob, cx + 2, 78 + bob], 0xffffff)
    g.lineStyle(2, L.topDark, 1)
    g.lineBetween(cx - 6, 56 + bob, cx + 2, 80 + bob)
    g.lineBetween(cx + 10, 56 + bob, cx + 2, 80 + bob)
    g.fillStyle(0xc0c0c0, 1)
    g.fillCircle(cx + 10, 66 + bob, 2.5)
  }
  // ceinture
  if (pat !== 'overall' && pat !== 'dirndl') {
    g.fillStyle(L.isT ? 0x6b4423 : 0x22313f, 1)
    g.fillRect(cx - 15, hipY - 6, 32, 6)
  }
  if (L.isT && pat !== 'edel' && pat !== 'shirt') {
    g.fillStyle(0x8e5a2f, 1)
    g.fillRoundedRect(cx - 16, hipY - 4, 12, 12, 3)
    g.fillStyle(0x777777, 1)
    g.fillRect(cx + 10, hipY - 8, 10, 5)
    g.fillStyle(0xc8894f, 1)
    g.fillRect(cx + 13, hipY - 4, 4, 14)
  }

  // jambe avant
  const footF = limb(g, cx + 4, hipY, p.legF, legLen, 12, L.shorts ? L.skin : L.pants)
  if (L.shorts) limb(g, cx + 4, hipY, p.legF, legLen * 0.45, 14, L.pants)
  g.fillStyle(L.boots, 1)
  g.fillRoundedRect(footF.x - 6, footF.y - 3, 18, 9, 4)
  if (L.shoeAccent !== undefined) {
    g.fillStyle(L.shoeAccent, 1)
    g.fillRect(footF.x - 4, footF.y + 3, 15, 2)
  }
  if (L.skirt !== undefined) {
    poly(g, [cx - 15, hipY - 8, cx + 17, hipY - 8, cx + 24, hipY + 16, cx - 22, hipY + 16], L.skirt)
    g.fillStyle(0xffffff, 0.9)
    g.fillRect(cx - 6, hipY - 8, 14, 22)
    g.lineStyle(2, 0xf4b942, 1)
    g.lineBetween(cx - 21, hipY + 13, cx + 23, hipY + 13)
  }

  // tête
  const hx = cx + 3
  const hy = 36 + bob
  const r = 21
  g.save()
  if (!L.isT) {
    // queue de cheval
    g.fillStyle(L.hair, 1)
    g.fillEllipse(hx - 23, hy + 4, 14, 24)
    g.fillEllipse(hx - 25, hy + 14, 10, 12)
    g.fillStyle(L.accent ?? 0xe63946, 1)
    g.fillCircle(hx - 19, hy - 4, 3.5)
  }
  // cou
  g.fillStyle(shade(L.skin, 0.9), 1)
  g.fillRect(hx - 6, hy + 14, 12, 10)
  g.fillStyle(L.skin, 1)
  g.fillCircle(hx, hy, r)
  // oreille
  g.fillStyle(shade(L.skin, 0.92), 1)
  g.fillCircle(hx - 5, hy + 3, 5)

  // cheveux
  g.fillStyle(L.hair, 1)
  g.slice(hx, hy, r + 1.5, Math.PI - 0.35, 0.15, false)
  g.fillPath()
  g.fillEllipse(hx - 12, hy - 2, 20, 26)
  if (L.isT) {
    // mèche courte
    poly(g, [hx - 4, hy - 22, hx + 20, hy - 14, hx + 12, hy - 8, hx + 2, hy - 12], L.hair)
  } else {
    // frange
    poly(g, [hx - 6, hy - 22, hx + 22, hy - 10, hx + 20, hy - 4, hx + 8, hy - 10, hx + 2, hy - 6], L.hair)
  }
  // barbe de Thibaud
  if (L.isT) {
    const bc = shade(L.hair, 1.15)
    g.fillStyle(bc, 1)
    g.slice(hx + 3, hy + 2, r - 1, 0.15, Math.PI - 0.75, false)
    g.fillPath()
    g.fillEllipse(hx + 9, hy + 15, 24, 14)
    // moustache
    g.fillEllipse(hx + 13, hy + 8, 14, 5)
    // zone de peau autour de la bouche
    g.fillStyle(shade(L.skin, 0.95), 1)
    g.fillEllipse(hx + 11, hy + 12, 9, 4)
  }
  // yeux
  const ex = hx + 6
  const ey = hy - 1
  const eyes = p.eyes ?? 'open'
  g.fillStyle(ink, 1)
  if (eyes === 'open' || eyes === 'wide') {
    const s = eyes === 'wide' ? 1.3 : 1
    g.fillEllipse(ex, ey, 5 * s, 7 * s)
    g.fillEllipse(ex + 10, ey, 4.5 * s, 7 * s)
    g.fillStyle(0xffffff, 1)
    g.fillCircle(ex + 1, ey - 2, 1.4)
    g.fillCircle(ex + 11, ey - 2, 1.3)
  } else if (eyes === 'closed') {
    g.lineStyle(2, ink, 1)
    g.beginPath()
    g.arc(ex, ey + 1, 3, Math.PI + 0.3, -0.3)
    g.strokePath()
    g.beginPath()
    g.arc(ex + 10, ey + 1, 3, Math.PI + 0.3, -0.3)
    g.strokePath()
  } else if (eyes === 'tired') {
    g.fillEllipse(ex, ey + 1, 5, 4)
    g.fillEllipse(ex + 10, ey + 1, 4.5, 4)
    g.lineStyle(2, shade(L.skin, 0.75), 1)
    g.lineBetween(ex - 3, ey - 1, ex + 3, ey - 1)
    g.lineBetween(ex + 7, ey - 1, ex + 13, ey - 1)
  } else {
    g.lineStyle(2, ink, 1)
    for (const dx of [0, 10]) {
      g.lineBetween(ex + dx - 3, ey - 3, ex + dx + 3, ey + 3)
      g.lineBetween(ex + dx - 3, ey + 3, ex + dx + 3, ey - 3)
    }
  }
  // sourcils
  g.lineStyle(2.5, shade(L.hair, 0.8), 1)
  g.lineBetween(ex - 3, ey - 8, ex + 3, ey - 9)
  g.lineBetween(ex + 8, ey - 9, ex + 13, ey - 8)
  // nez
  g.fillStyle(shade(L.skin, 0.85), 1)
  g.fillEllipse(hx + 19, hy + 4, 7, 6)
  // joue
  g.fillStyle(0xff7f7f, 0.35)
  g.fillCircle(hx + 14, hy + 8, 4)
  // bouche
  const mx = hx + 11
  const my = hy + 11
  const mouth = p.mouth ?? 'smile'
  if (mouth === 'smile' || mouth === 'grin') {
    if (mouth === 'grin') {
      g.fillStyle(0x7a1f1f, 1)
      g.slice(mx, my - 1, 6, 0, Math.PI, false)
      g.fillPath()
      g.fillStyle(0xffffff, 1)
      g.fillRect(mx - 5, my - 1, 10, 2)
    } else {
      g.lineStyle(2.5, ink, 1)
      g.beginPath()
      g.arc(mx, my - 2, 5, 0.3, Math.PI - 0.3)
      g.strokePath()
    }
  } else if (mouth === 'open' || mouth === 'o') {
    g.fillStyle(0x7a1f1f, 1)
    g.fillEllipse(mx, my, mouth === 'o' ? 6 : 9, mouth === 'o' ? 7 : 8)
  } else if (mouth === 'sad') {
    g.lineStyle(2.5, ink, 1)
    g.beginPath()
    g.arc(mx, my + 4, 5, Math.PI + 0.4, -0.4)
    g.strokePath()
  } else {
    g.lineStyle(2.5, ink, 1)
    g.lineBetween(mx - 4, my, mx + 4, my)
  }
  // lunettes de soleil
  if (L.glasses === 'round') {
    g.fillStyle(0x1b1b1b, 1)
    g.fillCircle(ex, ey, 5.5)
    g.fillCircle(ex + 11, ey, 5.5)
    g.lineStyle(1.5, 0x111111, 1)
    g.lineBetween(ex + 5, ey - 1, ex + 6, ey - 1)
    g.lineBetween(ex - 5, ey - 1, hx - 6, ey - 2)
    g.fillStyle(0xffffff, 0.5)
    g.fillCircle(ex + 2, ey - 2, 1.4)
    g.fillCircle(ex + 13, ey - 2, 1.4)
  } else if (L.glasses === 'sun') {
    g.fillStyle(0x1b1b1b, 1)
    g.fillRoundedRect(ex - 5, ey - 4, 10, 8, 3)
    g.fillRoundedRect(ex + 6, ey - 4, 10, 8, 3)
    g.lineStyle(2, 0x111111, 1)
    g.lineBetween(ex + 4, ey - 2, ex + 7, ey - 2)
    g.lineBetween(ex - 5, ey - 2, hx - 6, ey - 3)
    g.fillStyle(0x5a7fa8, 0.6)
    g.fillRect(ex - 3, ey - 3, 3, 2)
    g.fillRect(ex + 8, ey - 3, 3, 2)
  }
  // couvre-chef
  const hc = L.hatColor ?? 0x333333
  if (L.hat === 'beanie') {
    g.fillStyle(hc, 1)
    g.slice(hx, hy - 2, r + 2, Math.PI - 0.1, 0.1, false)
    g.fillPath()
    g.fillStyle(L.accent ?? 0xffffff, 1)
    g.fillRect(hx - r - 1, hy - 6, 2 * r + 2, 6)
    g.fillCircle(hx, hy - r - 4, 6)
  } else if (L.hat === 'cap') {
    g.fillStyle(hc, 1)
    g.slice(hx, hy - 3, r + 1, Math.PI, 0, false)
    g.fillPath()
    g.fillRoundedRect(hx + 4, hy - 7, 26, 6, 3)
  } else if (L.hat === 'bob') {
    g.fillStyle(shade(hc, 0.85), 1)
    g.fillEllipse(hx + 1, hy - 12, 58, 13)
    g.fillStyle(hc, 1)
    g.slice(hx, hy - 10, r + 1, Math.PI, 0, false)
    g.fillPath()
    g.fillRoundedRect(hx - r - 1, hy - 32, 2 * r + 2, 22, 9)
    g.fillStyle(shade(hc, 0.7), 1)
    g.fillRect(hx - r, hy - 16, 2 * r + 1, 4)
    g.fillStyle(0xffffff, 0.9)
    g.fillRect(hx - 5, hy - 27, 12, 6)
  } else if (L.hat === 'felt') {
    g.fillStyle(hc, 1)
    g.fillEllipse(hx, hy - 14, 54, 10)
    g.fillRoundedRect(hx - 15, hy - 34, 30, 22, 6)
    g.fillStyle(0xd62828, 1)
    g.fillRect(hx - 15, hy - 18, 30, 4)
    g.lineStyle(2, 0xbdbdbd, 1)
    g.lineBetween(hx + 12, hy - 18, hx + 22, hy - 36)
  }
  g.restore()

  // bras avant
  const shF = { x: cx + 4, y: 66 + bob }
  const handF = limb(g, shF.x, shF.y, p.armF, 26, 10, L.bareArms ? L.skin : L.top)
  if (L.pattern === 'hoodie') {
    // poche rose sur la manche
    const a = (p.armF * Math.PI) / 180
    g.fillStyle(L.accent ?? 0xf06292, 1)
    g.fillCircle(shF.x + Math.sin(a) * 9, shF.y + Math.cos(a) * 9, 3.5)
  }
  g.fillStyle(L.skin, 1)
  g.fillCircle(handF.x, handF.y, 6)
  if (p.poles) {
    g.lineStyle(3, 0x444444, 1)
    g.lineBetween(handF.x, handF.y - 6, handF.x - 20, handF.y + 36)
  }
  if (p.tool === 'hammer') {
    // marteau levé
    const a = (p.armF * Math.PI) / 180
    const dx = Math.sin(a)
    const dy = Math.cos(a)
    const tx = handF.x + dx * 14
    const ty = handF.y + dy * 14
    g.lineStyle(5, 0xc8894f, 1)
    g.lineBetween(handF.x - dx * 4, handF.y - dy * 4, tx, ty)
    g.fillStyle(0x6c757d, 1)
    g.fillCircle(tx, ty, 7)
    g.lineStyle(10, 0x6c757d, 1)
    g.lineBetween(tx - dy * 8, ty + dx * 8, tx + dy * 8, ty - dx * 8)
  } else if (p.tool === 'whistle') {
    // téléphone (le standard de la concession ne s'arrête jamais)
    g.fillStyle(0x222222, 1)
    g.fillRoundedRect(handF.x - 1, handF.y - 14, 9, 15, 2)
    g.fillStyle(0x6ab0de, 1)
    g.fillRect(handF.x + 1, handF.y - 12, 5, 10)
  }
}

export const POSES: Record<string, Pose> = {
  idle0: { legF: 4, legB: -4, armF: 8, armB: -6 },
  idle1: { legF: 4, legB: -4, armF: 10, armB: -8, bob: 1 },
  walk0: { legF: 26, legB: -24, armF: -22, armB: 22 },
  walk1: { legF: 8, legB: -6, armF: -6, armB: 6, bob: -2 },
  walk2: { legF: -24, legB: 26, armF: 22, armB: -22 },
  walk3: { legF: -6, legB: 8, armF: 6, armB: -6, bob: -2 },
  jump: { legF: 34, legB: -14, armF: 150, armB: 130, mouth: 'o', bob: -2 },
  hurt: { legF: 30, legB: -30, armF: 140, armB: -140, eyes: 'x', mouth: 'open' },
  ski: { legF: 22, legB: 14, armF: 40, armB: 30, crouch: 8, skis: true, poles: true, mouth: 'grin' },
  skiJump: { legF: 40, legB: 30, armF: 100, armB: 80, crouch: 10, skis: true, poles: true, mouth: 'open', eyes: 'wide' },
  cheer0: { legF: 10, legB: -10, armF: 160, armB: -160, mouth: 'grin', eyes: 'closed' },
  cheer1: { legF: 6, legB: -6, armF: 175, armB: -175, mouth: 'grin', eyes: 'closed', bob: -6 },
  tired: { legF: 20, legB: 16, armF: 4, armB: 2, crouch: 10, eyes: 'tired', mouth: 'sad' },
  talk: { legF: 4, legB: -4, armF: 70, armB: -6, mouth: 'open' },
  hammer0: { legF: 10, legB: -10, armF: 170, armB: -10, tool: 'hammer', mouth: 'grin' },
  hammer1: { legF: 10, legB: -10, armF: 70, armB: -10, tool: 'hammer', mouth: 'o', crouch: 4 },
  whistle: { legF: 6, legB: -6, armF: 160, armB: -10, tool: 'whistle', mouth: 'o', eyes: 'closed' },
  facepalm: { legF: 4, legB: -4, armF: 165, armB: -6, eyes: 'closed', mouth: 'flat' },
  shock: { legF: 12, legB: -12, armF: 120, armB: -120, eyes: 'wide', mouth: 'o' },
  climb0: { legF: 40, legB: -10, armF: 170, armB: 150 },
  climb1: { legF: -10, legB: 40, armF: 150, armB: 170 },
}

const UELI: Look = { skin: 0xf0b98a, hair: 0xc9a227, boots: 0x1d3557, isT: true, top: 0xf4a261, topDark: 0x6b4423, pants: 0x6b4423, pattern: 'stripe', hat: 'beanie', hatColor: 0xd62828, accent: 0xffffff }

export function buildCharacters(scene: Phaser.Scene) {
  make(scene, 'ueli_ski', CW, CH, (g) => drawChar(g, UELI, POSES.ski))
  make(scene, 'ueli_skiJump', CW, CH, (g) => drawChar(g, UELI, POSES.skiJump))
  make(scene, 'ueli_hurt', CW, CH, (g) => drawChar(g, UELI, POSES.hurt))
  for (const [oid, o] of Object.entries(OUTFITS)) {
    const who = o.who
    for (const [name, pose] of Object.entries(POSES)) {
      make(scene, `${who}_${oid}_${name}`, CW, CH, (g) => drawChar(g, o.look, pose))
    }
    const a = scene.anims
    const k = (n: string) => ({ key: `${who}_${oid}_${n}` })
    const base = `${who}_${oid}`
    if (!a.exists(`${base}-walk`)) {
      a.create({ key: `${base}-walk`, frames: ['walk0', 'walk1', 'walk2', 'walk3'].map(k), frameRate: 10, repeat: -1 })
      a.create({ key: `${base}-idle`, frames: ['idle0', 'idle1'].map(k), frameRate: 2, repeat: -1 })
      a.create({ key: `${base}-cheer`, frames: ['cheer0', 'cheer1'].map(k), frameRate: 5, repeat: -1 })
      a.create({ key: `${base}-hammer`, frames: ['hammer0', 'hammer1'].map(k), frameRate: 6, repeat: -1 })
      a.create({ key: `${base}-climb`, frames: ['climb0', 'climb1'].map(k), frameRate: 6, repeat: -1 })
    }
  }
}
