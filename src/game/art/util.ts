import Phaser from 'phaser'

export type G = Phaser.GameObjects.Graphics
export const D2R = Math.PI / 180

/** Dessine un membre arrondi partant de (x,y), angle en degrés (0 = vers le bas, positif = vers l'avant/droite) */
export function limb(g: G, x: number, y: number, angle: number, len: number, w: number, color: number) {
  const a = angle * D2R
  const ex = x + Math.sin(a) * len
  const ey = y + Math.cos(a) * len
  g.lineStyle(w, color, 1)
  g.lineBetween(x, y, ex, ey)
  g.fillStyle(color, 1)
  g.fillCircle(x, y, w / 2)
  g.fillCircle(ex, ey, w / 2)
  return { x: ex, y: ey }
}

export function shade(color: number, f: number) {
  const r = Math.min(255, Math.max(0, Math.round(((color >> 16) & 255) * f)))
  const gg = Math.min(255, Math.max(0, Math.round(((color >> 8) & 255) * f)))
  const b = Math.min(255, Math.max(0, Math.round((color & 255) * f)))
  return (r << 16) | (gg << 8) | b
}

export function poly(g: G, pts: number[], color: number, alpha = 1) {
  g.fillStyle(color, alpha)
  const p: Phaser.Types.Math.Vector2Like[] = []
  for (let i = 0; i < pts.length; i += 2) p.push({ x: pts[i], y: pts[i + 1] })
  g.fillPoints(p, true)
}

export function make(scene: Phaser.Scene, key: string, w: number, h: number, draw: (g: G) => void) {
  if (scene.textures.exists(key)) return
  const g = scene.make.graphics({ x: 0, y: 0 }, false)
  draw(g)
  g.generateTexture(key, w, h)
  g.destroy()
}

/** générateur pseudo-aléatoire déterministe */
export function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}
