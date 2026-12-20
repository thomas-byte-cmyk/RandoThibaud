import Phaser from 'phaser'
import { make, poly, type G } from './util'

export type ItemKind = 'essentiel' | 'utile' | 'outil' | 'absurde'

export interface Item {
  id: string
  nom: string
  kg: number
  kind: ItemKind
  draw: (g: G) => void
}

const ink = 0x1d2a3a

export const ITEMS: Item[] = [
  {
    id: 'gourde', nom: 'Gourde', kg: 1, kind: 'essentiel',
    draw: (g) => {
      g.fillStyle(0x457b9d, 1); g.fillRoundedRect(24, 18, 24, 46, 8)
      g.fillStyle(0xa8dadc, 1); g.fillRect(28, 30, 6, 28)
      g.fillStyle(0x1d3557, 1); g.fillRect(28, 8, 16, 12)
    },
  },
  {
    id: 'carte', nom: 'Carte IGN suisse', kg: 0.2, kind: 'essentiel',
    draw: (g) => {
      poly(g, [8, 16, 26, 10, 46, 16, 64, 10, 64, 58, 46, 64, 26, 58, 8, 64], 0xf1e3c6)
      poly(g, [26, 10, 46, 16, 46, 64, 26, 58], 0xe3cfa5)
      g.lineStyle(2, 0x6ab04c, 1); g.strokeCircle(30, 34, 10); g.strokeCircle(30, 34, 5)
      g.lineStyle(2, 0xd62828, 1); g.lineBetween(14, 52, 30, 34); g.lineBetween(30, 34, 56, 24)
    },
  },
  {
    id: 'veste', nom: 'Veste de pluie', kg: 0.8, kind: 'essentiel',
    draw: (g) => {
      poly(g, [20, 14, 52, 14, 64, 26, 58, 34, 52, 30, 52, 64, 20, 64, 20, 30, 14, 34, 8, 26], 0xf4a261)
      g.lineStyle(2, 0xc77b3c, 1); g.lineBetween(36, 16, 36, 62)
      g.fillStyle(0xc77b3c, 1); g.fillEllipse(36, 14, 18, 8)
    },
  },
  {
    id: 'sandwich', nom: 'Pique-nique', kg: 0.6, kind: 'essentiel',
    draw: (g) => {
      poly(g, [8, 52, 36, 16, 64, 52], 0xf6d28b)
      poly(g, [10, 50, 36, 20, 62, 50], 0x6ab04c)
      poly(g, [12, 54, 36, 24, 60, 54], 0xe76f51)
      poly(g, [8, 60, 36, 26, 64, 60], 0xf2c46d)
      g.lineStyle(2, 0xc9953f, 1); g.lineBetween(8, 60, 64, 60)
    },
  },
  {
    id: 'trousse', nom: 'Trousse de secours', kg: 0.5, kind: 'essentiel',
    draw: (g) => {
      g.fillStyle(0xd62828, 1); g.fillRoundedRect(10, 20, 52, 38, 8)
      g.fillStyle(0x8e1b1b, 1); g.fillRect(28, 12, 16, 10)
      g.fillStyle(0xffffff, 1); g.fillRect(32, 28, 8, 22); g.fillRect(25, 35, 22, 8)
    },
  },
  {
    id: 'creme', nom: 'Crème solaire', kg: 0.2, kind: 'essentiel',
    draw: (g) => {
      g.fillStyle(0xffd166, 1); g.fillRoundedRect(22, 18, 28, 46, 6)
      g.fillStyle(0xef476f, 1); g.fillRect(26, 6, 20, 14)
      g.fillStyle(0xf77f00, 1); g.fillCircle(36, 40, 8)
      g.lineStyle(2, 0xf77f00, 1)
      for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; g.lineBetween(36 + Math.cos(a) * 10, 40 + Math.sin(a) * 10, 36 + Math.cos(a) * 14, 40 + Math.sin(a) * 14) }
    },
  },
  {
    id: 'frontale', nom: 'Lampe frontale', kg: 0.2, kind: 'utile',
    draw: (g) => {
      g.lineStyle(6, 0x2a9d8f, 1); g.strokeEllipse(36, 38, 50, 32)
      g.fillStyle(0x333333, 1); g.fillRoundedRect(48, 28, 18, 18, 4)
      g.fillStyle(0xfff3a0, 1); g.fillCircle(58, 37, 6)
    },
  },
  {
    id: 'raquettes', nom: 'Raquettes à neige', kg: 2, kind: 'utile',
    draw: (g) => {
      for (const x of [24, 48]) {
        g.lineStyle(4, 0x1d3557, 1); g.strokeEllipse(x, 36, 20, 50)
        g.lineStyle(1.5, 0x1d3557, 0.7)
        for (let y = 18; y < 58; y += 7) g.lineBetween(x - 8, y, x + 8, y)
      }
    },
  },
  {
    id: 'chocolat', nom: 'Chocolat suisse', kg: 0.3, kind: 'utile',
    draw: (g) => {
      g.fillStyle(0x5a2e1a, 1); g.fillRoundedRect(8, 20, 56, 32, 4)
      g.lineStyle(2, 0x3b1d0e, 1); g.lineBetween(22, 20, 22, 52); g.lineBetween(8, 36, 30, 36)
      g.fillStyle(0xd8c06a, 1); g.fillRect(28, 18, 8, 36)
      g.fillStyle(0x6a1b9a, 1); g.fillRoundedRect(34, 16, 32, 40, 4)
      g.fillStyle(0xf4d35e, 1); g.fillRect(40, 30, 20, 4); g.fillRect(40, 38, 14, 3)
    },
  },
  {
    id: 'perceuse', nom: 'Perceuse-visseuse', kg: 3, kind: 'outil',
    draw: (g) => {
      g.fillStyle(0xf4b942, 1); g.fillRoundedRect(14, 18, 40, 20, 6)
      g.fillStyle(0x333333, 1); g.fillRect(54, 24, 12, 8); g.fillRect(64, 26, 6, 4)
      poly(g, [22, 36, 36, 36, 32, 60, 18, 60], 0x333333)
      g.fillStyle(0xf4b942, 1); g.fillRect(14, 56, 26, 8)
    },
  },
  {
    id: 'scie', nom: 'Scie égoïne', kg: 1.2, kind: 'outil',
    draw: (g) => {
      poly(g, [14, 24, 66, 40, 66, 54, 14, 40], 0xc0c7cf)
      g.fillStyle(0x8e5a2f, 1); g.fillRoundedRect(2, 18, 18, 28, 6)
      g.fillStyle(0xf1e3c6, 1); g.fillEllipse(11, 32, 8, 12)
      g.lineStyle(1.5, 0x6c757d, 1)
      for (let x = 18; x < 66; x += 5) g.lineBetween(x, 41 + (x - 14) * 0.27, x + 2, 45 + (x - 14) * 0.27)
    },
  },
  {
    id: 'marteau', nom: 'Marteau (le 3e)', kg: 1, kind: 'outil',
    draw: (g) => {
      g.lineStyle(8, 0xc8894f, 1); g.lineBetween(20, 62, 44, 22)
      g.fillStyle(0x6c757d, 1)
      poly(g, [28, 14, 60, 18, 58, 30, 26, 26], 0x6c757d)
    },
  },
  {
    id: 'niveau', nom: 'Niveau à bulle', kg: 1.5, kind: 'outil',
    draw: (g) => {
      g.fillStyle(0xf4b942, 1); g.fillRoundedRect(4, 26, 64, 20, 4)
      g.fillStyle(0xa8e6a3, 1); g.fillRoundedRect(28, 30, 16, 12, 4)
      g.fillStyle(0xffffff, 1); g.fillCircle(36, 36, 3)
      g.lineStyle(2, ink, 1); g.lineBetween(30, 30, 30, 42); g.lineBetween(42, 30, 42, 42)
    },
  },
  {
    id: 'rabot', nom: 'Rabot de collection', kg: 2.5, kind: 'outil',
    draw: (g) => {
      poly(g, [8, 50, 64, 50, 60, 34, 14, 34], 0xa0612e)
      g.fillStyle(0x6c757d, 1); g.fillRect(30, 20, 8, 18)
      g.fillStyle(0x5a2e1a, 1); g.fillCircle(50, 30, 8); g.fillRoundedRect(14, 28, 12, 10, 4)
    },
  },
  {
    id: 'etabli', nom: 'Établi « pliant »', kg: 25, kind: 'outil',
    draw: (g) => {
      g.fillStyle(0xa0612e, 1); g.fillRect(4, 20, 64, 12)
      g.fillStyle(0x8e5a2f, 1); g.fillRect(10, 32, 8, 32); g.fillRect(54, 32, 8, 32); g.fillRect(10, 48, 52, 6)
      g.fillStyle(0x6c757d, 1); g.fillRect(52, 12, 12, 10)
    },
  },
  {
    id: 'poutre', nom: 'Poutre en chêne (4 m)', kg: 18, kind: 'outil',
    draw: (g) => {
      poly(g, [4, 44, 56, 12, 68, 18, 16, 50], 0xa0612e)
      poly(g, [4, 44, 16, 50, 16, 58, 4, 52], 0x7a461f)
      poly(g, [16, 50, 68, 18, 68, 26, 16, 58], 0x8e5a2f)
      g.lineStyle(1.5, 0x6b3a1e, 1); g.lineBetween(14, 42, 50, 20)
    },
  },
  {
    id: 'carnet', nom: 'Carnets de correspondance', kg: 2, kind: 'absurde',
    draw: (g) => {
      for (let i = 0; i < 4; i++) { g.fillStyle([0x457b9d, 0xe63946, 0x2a9d8f, 0xf4a261][i], 1); g.fillRect(14, 50 - i * 11, 44, 10) }
      g.fillStyle(0xffffff, 1); g.fillRect(48, 52 - 3 * 11, 6, 6)
    },
  },
  {
    id: 'sifflet', nom: 'Sifflet de surveillance', kg: 0.05, kind: 'absurde',
    draw: (g) => {
      g.fillStyle(0xf4b942, 1); g.fillRoundedRect(12, 30, 40, 18, 6); g.fillCircle(46, 40, 12)
      g.fillStyle(ink, 1); g.fillRect(16, 34, 10, 4)
      g.lineStyle(2, 0xe63946, 1); g.strokeCircle(10, 24, 8)
    },
  },
  {
    id: 'grillepain', nom: 'Grille-pain', kg: 2, kind: 'absurde',
    draw: (g) => {
      g.fillStyle(0xc0c7cf, 1); g.fillRoundedRect(8, 26, 56, 36, 10)
      g.fillStyle(0x333333, 1); g.fillRect(18, 26, 12, 4); g.fillRect(42, 26, 12, 4)
      g.fillStyle(0xd9a05b, 1); g.fillRoundedRect(19, 12, 10, 16, 3); g.fillRoundedRect(43, 14, 10, 14, 3)
    },
  },
  {
    id: 'caquelon', nom: 'Caquelon à fondue', kg: 3, kind: 'absurde',
    draw: (g) => {
      g.fillStyle(0xd62828, 1); g.fillEllipse(36, 44, 52, 30); g.fillRect(10, 30, 52, 14)
      g.fillStyle(0xf6d28b, 1); g.fillEllipse(36, 30, 52, 12)
      g.lineStyle(6, 0x5a2e1a, 1); g.lineBetween(62, 36, 70, 30)
      g.lineStyle(2, 0x6c757d, 1); g.lineBetween(30, 30, 20, 8); g.lineBetween(42, 30, 50, 8)
    },
  },
]

export function buildItems(scene: Phaser.Scene) {
  for (const it of ITEMS) make(scene, `item_${it.id}`, 72, 72, it.draw)
}
