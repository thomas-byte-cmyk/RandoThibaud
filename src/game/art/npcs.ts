import Phaser from 'phaser'
import { limb, make, poly, shade, type G } from './util'

const ink = 0x1d2a3a

interface NpcLook {
  skin: number
  hair: number
  hairStyle: 'bald' | 'short' | 'bun' | 'long' | 'grey'
  top: number
  pants: number
  shoes: number
  body: 'slim' | 'round' | 'tall'
  mustache?: number
  beard?: number
  glasses?: boolean
  hat?: { kind: 'felt' | 'cap' | 'beret' | 'headband' | 'straw' | 'bowler'; color: number }
  apron?: number
  tie?: number
  vest?: number
  goggles?: boolean
  stripe?: number
  skirt?: number
  prop?: 'briefcase' | 'clipboard' | 'pipe' | 'rolling' | 'skis' | 'saw' | 'none'
}

function person(g: G, L: NpcLook, talking: boolean) {
  const cx = 70
  const wide = L.body === 'round' ? 1.25 : L.body === 'tall' ? 0.9 : 1
  const top = L.body === 'tall' ? 70 : 82
  g.fillStyle(0x000000, 0.15)
  g.fillEllipse(cx, 194, 80, 10)
  // jambes
  if (L.skirt !== undefined) {
    g.fillStyle(L.skin, 1)
    g.fillRect(cx - 14, 150, 10, 36)
    g.fillRect(cx + 4, 150, 10, 36)
  } else {
    g.fillStyle(L.pants, 1)
    g.fillRoundedRect(cx - 22 * wide, 140, 20 * wide, 48, 6)
    g.fillRoundedRect(cx + 2, 140, 20 * wide, 48, 6)
  }
  g.fillStyle(L.shoes, 1)
  g.fillRoundedRect(cx - 26 * wide, 184, 26 * wide, 10, 4)
  g.fillRoundedRect(cx + 2, 184, 26 * wide, 10, 4)
  // corps
  g.fillStyle(L.top, 1)
  if (L.body === 'round') g.fillEllipse(cx, 116, 92, 84)
  else g.fillRoundedRect(cx - 30 * wide, top, 60 * wide, 152 - top, 18)
  if (L.stripe !== undefined) {
    g.fillStyle(L.stripe, 1)
    g.fillRect(cx - 30 * wide, 110, 60 * wide, 10)
  }
  if (L.skirt !== undefined) poly(g, [cx - 32, 124, cx + 32, 124, cx + 42, 160, cx - 42, 160], L.skirt)
  if (L.vest !== undefined) {
    g.fillStyle(L.vest, 1)
    g.fillRect(cx - 28 * wide, top + 4, 18, 60)
    g.fillRect(cx + 28 * wide - 18, top + 4, 18, 60)
  }
  if (L.apron !== undefined) {
    g.fillStyle(L.apron, 1)
    g.fillRoundedRect(cx - 22, top + 18, 44, 70, 8)
    g.lineStyle(2, shade(L.apron, 0.8), 1)
    g.strokeRoundedRect(cx - 12, top + 46, 24, 18, 4)
  }
  if (L.tie !== undefined) {
    g.fillStyle(0xffffff, 1)
    poly(g, [cx - 10, top, cx + 10, top, cx, top + 16], 0xffffff)
    poly(g, [cx - 4, top + 6, cx + 4, top + 6, cx + 6, top + 44, cx, top + 52, cx - 6, top + 44], L.tie)
  }
  // bras
  const armC = L.vest !== undefined ? L.top : shade(L.top, 0.92)
  limb(g, cx - 34 * wide, top + 10, talking ? 150 : 12, 40, 15, armC)
  limb(g, cx + 34 * wide, top + 10, talking ? -40 : -12, 40, 15, armC)
  g.fillStyle(L.skin, 1)
  if (talking) g.fillCircle(cx - 34 * wide - 6, top - 26, 8)
  else g.fillCircle(cx - 34 * wide - 8, top + 50, 8)
  g.fillCircle(cx + 34 * wide + (talking ? 26 : 8), top + (talking ? 40 : 50), 8)
  // accessoires
  const hx = cx + 34 * wide + 8
  const hy = top + 54
  if (L.prop === 'briefcase') {
    g.fillStyle(0x5a2e1a, 1)
    g.fillRoundedRect(hx - 18, hy, 36, 28, 4)
    g.lineStyle(3, 0x3b1d0e, 1)
    g.strokeRoundedRect(hx - 8, hy - 8, 16, 10, 3)
  } else if (L.prop === 'clipboard') {
    g.fillStyle(0x8e5a2f, 1)
    g.fillRect(hx - 14, hy - 20, 28, 38)
    g.fillStyle(0xffffff, 1)
    g.fillRect(hx - 10, hy - 14, 20, 28)
    g.lineStyle(1.5, 0x888888, 1)
    for (let y = hy - 8; y < hy + 12; y += 5) g.lineBetween(hx - 7, y, hx + 7, y)
  } else if (L.prop === 'rolling') {
    g.fillStyle(0xc8894f, 1)
    g.fillRoundedRect(hx - 24, hy - 4, 48, 10, 5)
  } else if (L.prop === 'skis') {
    g.fillStyle(0xd62828, 1)
    g.fillRoundedRect(hx - 4, hy - 90, 7, 120, 3)
    g.fillStyle(0xf4b942, 1)
    g.fillRoundedRect(hx + 4, hy - 86, 7, 118, 3)
  } else if (L.prop === 'saw') {
    poly(g, [hx - 4, hy - 4, hx + 40, hy + 10, hx + 40, hy + 22, hx - 4, hy + 10], 0xc0c7cf)
    g.fillStyle(0x8e5a2f, 1)
    g.fillRoundedRect(hx - 14, hy - 8, 14, 22, 4)
  }
  // tête
  const fy = top - 34
  g.fillStyle(L.skin, 1)
  g.fillCircle(cx, fy, 28)
  g.fillStyle(shade(L.skin, 0.9), 1)
  g.fillEllipse(cx + 4, fy + 6, 16, 13)
  // cheveux
  if (L.hairStyle === 'short' || L.hairStyle === 'grey') {
    g.fillStyle(L.hair, 1)
    g.slice(cx, fy, 29, Math.PI - 0.1, 0.1, false)
    g.fillPath()
  } else if (L.hairStyle === 'bun') {
    g.fillStyle(L.hair, 1)
    g.slice(cx, fy, 29, Math.PI - 0.1, 0.1, false)
    g.fillPath()
    g.fillCircle(cx, fy - 30, 14)
  } else if (L.hairStyle === 'long') {
    g.fillStyle(L.hair, 1)
    g.fillEllipse(cx, fy + 8, 66, 74)
    g.fillStyle(L.skin, 1)
    g.fillCircle(cx + 2, fy + 2, 24)
    g.fillStyle(L.hair, 1)
    g.slice(cx, fy, 29, Math.PI - 0.1, 0.1, false)
    g.fillPath()
  } else {
    g.fillStyle(L.hair, 1)
    g.fillEllipse(cx - 26, fy + 2, 10, 18)
    g.fillEllipse(cx + 26, fy + 2, 10, 18)
  }
  // yeux
  g.fillStyle(ink, 1)
  g.fillCircle(cx - 10, fy - 2, 3.2)
  g.fillCircle(cx + 10, fy - 2, 3.2)
  g.fillStyle(0xffffff, 1)
  g.fillCircle(cx - 9, fy - 3, 1.1)
  g.fillCircle(cx + 11, fy - 3, 1.1)
  g.lineStyle(3, shade(L.hair, 0.8), 1)
  g.lineBetween(cx - 16, fy - 11, cx - 5, fy - 10)
  g.lineBetween(cx + 5, fy - 10, cx + 16, fy - 11)
  if (L.glasses) {
    g.lineStyle(2.5, ink, 1)
    g.strokeCircle(cx - 10, fy - 2, 8)
    g.strokeCircle(cx + 10, fy - 2, 8)
    g.lineBetween(cx - 2, fy - 2, cx + 2, fy - 2)
  }
  if (L.goggles) {
    g.fillStyle(0xf4b942, 1)
    g.fillRoundedRect(cx - 22, fy - 30, 44, 12, 6)
    g.fillStyle(0x6ab0de, 1)
    g.fillRoundedRect(cx - 18, fy - 28, 36, 8, 4)
  }
  // joues
  g.fillStyle(0xff7f7f, 0.35)
  g.fillCircle(cx - 16, fy + 9, 5)
  g.fillCircle(cx + 16, fy + 9, 5)
  if (L.beard !== undefined) {
    g.fillStyle(L.beard, 1)
    g.slice(cx, fy + 4, 26, 0.15, Math.PI - 0.15, false)
    g.fillPath()
    g.fillEllipse(cx, fy + 28, 34, 22)
  }
  if (L.mustache !== undefined) {
    g.fillStyle(L.mustache, 1)
    g.fillEllipse(cx - 11, fy + 14, 22, 9)
    g.fillEllipse(cx + 11, fy + 14, 22, 9)
  }
  // bouche
  if (talking) {
    g.fillStyle(0x7a1f1f, 1)
    g.fillEllipse(cx, fy + 21, 12, 9)
  } else {
    g.lineStyle(2.5, ink, 1)
    g.beginPath()
    g.arc(cx, fy + 16, 6, 0.4, Math.PI - 0.4)
    g.strokePath()
  }
  if (L.prop === 'pipe') {
    g.lineStyle(3, 0x3b1d0e, 1)
    g.lineBetween(cx + 6, fy + 20, cx + 24, fy + 26)
    g.fillStyle(0x3b1d0e, 1)
    g.fillRect(cx + 22, fy + 16, 8, 12)
  }
  // chapeau
  if (L.hat) {
    const c = L.hat.color
    g.fillStyle(c, 1)
    if (L.hat.kind === 'felt') {
      g.fillEllipse(cx, fy - 22, 76, 12)
      g.fillRoundedRect(cx - 22, fy - 46, 44, 26, 8)
      g.fillStyle(0xd62828, 1)
      g.fillRect(cx - 22, fy - 28, 44, 5)
    } else if (L.hat.kind === 'cap') {
      g.slice(cx, fy - 6, 30, Math.PI, 0, false)
      g.fillPath()
      g.fillRoundedRect(cx, fy - 12, 36, 8, 4)
    } else if (L.hat.kind === 'beret') {
      g.fillEllipse(cx - 4, fy - 24, 64, 22)
      g.fillCircle(cx - 4, fy - 36, 4)
    } else if (L.hat.kind === 'headband') {
      g.fillRect(cx - 28, fy - 18, 56, 9)
    } else if (L.hat.kind === 'straw') {
      g.fillEllipse(cx, fy - 22, 84, 14)
      g.fillRoundedRect(cx - 20, fy - 42, 40, 22, 10)
      g.fillStyle(0xd62828, 1)
      g.fillRect(cx - 20, fy - 26, 40, 4)
    } else if (L.hat.kind === 'bowler') {
      g.fillEllipse(cx, fy - 22, 66, 10)
      g.slice(cx, fy - 22, 22, Math.PI, 0, false)
      g.fillPath()
    }
  }
}

export const NPCS: Record<string, { nom: string; color: number; look: NpcLook }> = {
  zbinden: { nom: 'Maître Zbinden', color: 0x4a4e69, look: { skin: 0xf2d0b0, hair: 0x333333, hairStyle: 'grey', top: 0x4a4e69, pants: 0x2b2d42, shoes: 0x111111, body: 'tall', glasses: true, tie: 0xd62828, hat: { kind: 'bowler', color: 0x222222 }, prop: 'briefcase' } },
  gaston: { nom: 'Gaston', color: 0x6a994e, look: { skin: 0xe8b48a, hair: 0xdddddd, hairStyle: 'grey', top: 0x6a994e, pants: 0x3d5a80, shoes: 0x5a2e1a, body: 'round', mustache: 0xeeeeee, hat: { kind: 'straw', color: 0xe9c46a }, prop: 'pipe' } },
  rosli: { nom: 'Mme Rösli', color: 0xe76f51, look: { skin: 0xf7d2b6, hair: 0x7a4a2a, hairStyle: 'bun', top: 0xe76f51, pants: 0x3d3d3d, shoes: 0x3b2a1e, body: 'round', apron: 0xffffff, skirt: 0x8e1b1b, prop: 'rolling' } },
  fritz: { nom: 'Fritz', color: 0x8e5a2f, look: { skin: 0xd9a57a, hair: 0xbbbbbb, hairStyle: 'grey', top: 0x8e5a2f, pants: 0x4a3b2a, shoes: 0x2b2118, body: 'slim', beard: 0xcccccc, hat: { kind: 'cap', color: 0x3d5a3d }, vest: 0x5a3a1e, prop: 'saw' } },
  ueli: { nom: 'Ueli', color: 0xf4a261, look: { skin: 0xf0b98a, hair: 0xc9a227, hairStyle: 'short', top: 0xf4a261, pants: 0x6b4423, shoes: 0x1d3557, body: 'slim', mustache: 0xc9a227, goggles: true, hat: { kind: 'headband', color: 0xd62828 }, stripe: 0x6b4423, prop: 'skis' } },
  kalin: { nom: 'Inspecteur Kälin', color: 0x6c757d, look: { skin: 0xf2d0b0, hair: 0x555555, hairStyle: 'short', top: 0x8d939b, pants: 0x6c757d, shoes: 0x222222, body: 'tall', glasses: true, tie: 0x1d3557, prop: 'clipboard', mustache: 0x555555 } },
  lina: { nom: 'Lina', color: 0x2a9d8f, look: { skin: 0xc68642, hair: 0x2b1d0e, hairStyle: 'long', top: 0x2a9d8f, pants: 0x264653, shoes: 0x3b2a1e, body: 'slim', hat: { kind: 'cap', color: 0xf4a261 } } },
  villageois1: { nom: 'Un habitant', color: 0x457b9d, look: { skin: 0xf1c27d, hair: 0x6b3a1e, hairStyle: 'short', top: 0x457b9d, pants: 0x3d3d3d, shoes: 0x222222, body: 'slim', vest: 0x1d3557 } },
  villageois2: { nom: 'Une habitante', color: 0xb5838d, look: { skin: 0xf7d2b6, hair: 0xe0b04f, hairStyle: 'long', top: 0xb5838d, pants: 0x3d3d3d, shoes: 0x222222, body: 'slim', skirt: 0x6d597a } },
}

export function buildNpcs(scene: Phaser.Scene) {
  for (const [id, n] of Object.entries(NPCS)) {
    make(scene, `npc_${id}`, 140, 200, (g) => person(g, n.look, false))
    make(scene, `npc_${id}_talk`, 140, 200, (g) => person(g, n.look, true))
  }
  // marmotte chef de bande : Kevin, avec sa casquette à l'envers
  make(scene, 'kevin', 60, 70, (g) => {
    const body = 0x9a6b43
    g.fillStyle(0x000000, 0.15)
    g.fillEllipse(30, 66, 40, 6)
    g.fillStyle(body, 1)
    g.fillEllipse(30, 48, 34, 34)
    g.fillStyle(0xd9b48f, 1)
    g.fillEllipse(34, 50, 18, 22)
    g.fillStyle(body, 1)
    g.fillCircle(32, 26, 13)
    g.fillStyle(0xd62828, 1)
    g.slice(32, 22, 13, Math.PI, 0, false)
    g.fillPath()
    g.fillRoundedRect(10, 18, 14, 5, 2)
    g.fillStyle(0xd9b48f, 1)
    g.fillEllipse(37, 31, 14, 10)
    g.fillStyle(ink, 1)
    g.fillCircle(30, 24, 2.5)
    g.fillCircle(39, 24, 2.5)
    g.fillStyle(0xffffff, 1)
    g.fillRect(35, 32, 4, 5)
    g.fillStyle(0x222222, 1)
    g.fillRoundedRect(40, 40, 10, 16, 2)
    g.fillStyle(0x6ab0de, 1)
    g.fillRect(41, 42, 8, 11)
  })
  // photo ancienne de Rosa et Anselme
  make(scene, 'photo_ra', 160, 130, (g) => {
    g.fillStyle(0x5a3a1e, 1)
    g.fillRect(0, 0, 160, 130)
    g.fillStyle(0xe8d6b0, 1)
    g.fillRect(8, 8, 144, 114)
    g.fillStyle(0xcdb689, 1)
    poly(g, [8, 90, 50, 40, 80, 70, 110, 30, 152, 80, 152, 122, 8, 122], 0xcdb689)
    for (const [x, hc, d] of [[60, 0x6b5235, 0], [100, 0x6b5235, 1]] as const) {
      g.fillStyle(0x8a7350, 1)
      g.fillRoundedRect(x - 14, 70, 28, 46, 8)
      g.fillStyle(0xd9c39a, 1)
      g.fillCircle(x, 58, 13)
      g.fillStyle(hc, 1)
      if (d) {
        g.slice(x, 56, 14, Math.PI - 0.2, 0.2, false)
        g.fillPath()
        g.fillCircle(x, 42, 7)
      } else {
        g.fillEllipse(x, 46, 30, 8)
        g.fillRect(x - 9, 36, 18, 10)
        g.fillStyle(0x6b5235, 1)
        g.fillEllipse(x, 66, 16, 8)
      }
    }
    g.fillStyle(0x6b5235, 1)
    g.fillRect(124, 30, 6, 86)
    g.fillRect(110, 46, 34, 5)
  })
}
