import Phaser from 'phaser'
import { C, H, W } from '../constants'
import { button, panel, txt } from '../ui'
import { Sfx } from '../audio'

export interface MiniResult {
  score: number
  stars: number // 1..3
  data?: Record<string, number>
}

export interface MiniInit<P> {
  params: P
  done: (r: MiniResult) => void
}

/** Lance un mini-jeu par-dessus la scène courante et attend son résultat */
export function runMini<P>(scene: Phaser.Scene, key: string, params: P): Promise<MiniResult> {
  return new Promise((resolve) => {
    scene.scene.pause()
    scene.scene.launch(key, {
      params,
      done: (r: MiniResult) => {
        scene.scene.stop(key)
        scene.scene.resume()
        resolve(r)
      },
    } satisfies MiniInit<P>)
    scene.scene.bringToTop(key)
  })
}

export abstract class MiniScene<P> extends Phaser.Scene {
  params!: P
  private doneCb!: (r: MiniResult) => void
  init(d: MiniInit<P>) {
    this.params = d.params
    this.doneCb = d.done
  }

  /** fond commun + titre + consigne, puis bouton « Go ! » */
  intro(title: string, rules: string, color: number, onGo: () => void) {
    this.add.rectangle(0, 0, W, H, 0x0f1d33, 0.85).setOrigin(0)
    const items: Phaser.GameObjects.GameObject[] = []
    items.push(panel(this, W / 2 - 400, 120, 800, 460))
    items.push(txt(this, W / 2, 190, title, 46, Phaser.Display.Color.IntegerToColor(color).rgba, { fontStyle: '700' }).setOrigin(0.5))
    items.push(txt(this, W / 2, 330, rules, 26, C.inkS, { align: 'center', wordWrap: { width: 700 }, lineSpacing: 8 }).setOrigin(0.5))
    items.push(
      button(this, W / 2, 500, 'C’est parti !', () => {
        items.forEach((i) => i.destroy())
        onGo()
      }, { w: 320, color }),
    )
  }

  finish(score: number, stars: number, comment: string, data?: Record<string, number>) {
    stars = Phaser.Math.Clamp(Math.round(stars), 1, 3)
    Sfx.success()
    const d = 5000
    this.add.rectangle(0, 0, W, H, 0x0f1d33, 0.7).setOrigin(0).setDepth(d).setInteractive()
    const root = this.add.container(0, 0).setDepth(d + 1)
    root.add(panel(this, W / 2 - 330, 150, 660, 420))
    root.add(txt(this, W / 2, 210, 'Terminé !', 46, C.redS, { fontStyle: '700' }).setOrigin(0.5))
    for (let i = 0; i < 3; i++) {
      const g = this.add.graphics()
      const on = i < stars
      g.fillStyle(on ? C.gold : 0xd0d0d0, 1)
      const cx = W / 2 - 110 + i * 110
      const pts: Phaser.Types.Math.Vector2Like[] = []
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + (k * Math.PI) / 5
        const rr = k % 2 ? 18 : 42
        pts.push({ x: Math.cos(a) * rr, y: Math.sin(a) * rr })
      }
      g.fillPoints(pts, true)
      g.setPosition(cx, 310).setScale(0)
      root.add(g)
      this.tweens.add({ targets: g, scale: 1, delay: 300 + i * 250, duration: 300, ease: 'Back.easeOut' })
    }
    root.add(txt(this, W / 2, 400, comment, 24, C.inkS, { align: 'center', wordWrap: { width: 580 } }).setOrigin(0.5))
    root.add(txt(this, W / 2, 448, `Score : ${score}`, 26, '#555555').setOrigin(0.5))
    root.add(button(this, W / 2, 520, 'Continuer', () => this.doneCb({ score, stars, data }), { w: 280, color: C.teal }))
  }
}
