import Phaser from 'phaser'
import { C, H, W } from '../constants'
import { MiniScene } from './base'
import { button, txt } from '../ui'
import { Sfx } from '../audio'
import { drawRefuge } from '../art/refuge'
import { poly, type G } from '../art/util'

export interface PlansParams {
  plan: 'facade' | 'coupe' | 'cave' | 'carte'
  diff: number
}

const TITRES = { facade: 'Plan de la façade (1923)', coupe: 'Coupe de la charpente', cave: 'Plan de la cave secrète', carte: 'Carte du sommet secret' }
const SIZE = 480

function blueprint(g: G, plan: PlansParams['plan']) {
  g.fillStyle(0x1d4e89, 1)
  g.fillRect(0, 0, SIZE, SIZE)
  g.lineStyle(1, 0x3b6fb0, 1)
  for (let i = 0; i <= SIZE; i += 24) {
    g.lineBetween(i, 0, i, SIZE)
    g.lineBetween(0, i, SIZE, i)
  }
  g.lineStyle(3, 0xe8f4ff, 1)
  g.strokeRect(10, 10, SIZE - 20, SIZE - 20)
  if (plan === 'facade') {
    g.lineStyle(4, 0xe8f4ff, 1)
    g.strokeRect(80, 200, 320, 200)
    g.lineBetween(50, 210, 240, 70)
    g.lineBetween(240, 70, 430, 210)
    g.strokeRect(210, 300, 60, 100)
    g.strokeRect(110, 240, 60, 50)
    g.strokeRect(310, 240, 60, 50)
    g.strokeCircle(240, 150, 22)
    g.lineStyle(2, 0xffd166, 1)
    g.lineBetween(80, 430, 400, 430)
    g.lineBetween(80, 424, 80, 436)
    g.lineBetween(400, 424, 400, 436)
  } else if (plan === 'coupe') {
    g.lineStyle(4, 0xe8f4ff, 1)
    g.lineBetween(60, 300, 240, 90)
    g.lineBetween(240, 90, 420, 300)
    g.lineBetween(60, 300, 420, 300)
    g.lineBetween(240, 90, 240, 300)
    g.lineBetween(150, 195, 240, 300)
    g.lineBetween(330, 195, 240, 300)
    g.lineBetween(105, 247, 375, 247)
    g.strokeRect(70, 300, 340, 120)
    g.lineStyle(2, 0xffd166, 1)
    g.strokeCircle(240, 90, 10)
    g.strokeCircle(240, 300, 10)
  } else if (plan === 'cave') {
    g.lineStyle(4, 0xe8f4ff, 1)
    g.strokeRect(60, 60, 360, 220)
    g.strokeRect(60, 280, 160, 140)
    g.lineBetween(220, 330, 420, 330)
    g.lineBetween(420, 280, 420, 420)
    g.lineBetween(220, 420, 420, 420)
    for (let i = 0; i < 6; i++) g.lineBetween(80 + i * 20, 280, 80 + i * 20, 300 + i * 20)
    g.lineStyle(3, 0xffd166, 1)
    g.lineBetween(330, 360, 350, 390)
    g.lineBetween(350, 360, 330, 390)
    g.strokeCircle(340, 375, 26)
  } else {
    g.lineStyle(3, 0xe8f4ff, 1)
    poly(g, [40, 440, 140, 220, 200, 300, 280, 120, 330, 200, 440, 440], 0x2b5f9e)
    g.strokePoints([{ x: 40, y: 440 }, { x: 140, y: 220 }, { x: 200, y: 300 }, { x: 280, y: 120 }, { x: 330, y: 200 }, { x: 440, y: 440 }], false)
    g.lineStyle(3, 0xffd166, 1)
    let px = 80
    let py = 430
    for (const [x, y] of [[150, 380], [210, 330], [250, 260], [270, 180], [282, 132]]) {
      for (let t = 0; t < 1; t += 0.2) g.lineBetween(px + (x - px) * t, py + (y - py) * t, px + (x - px) * (t + 0.1), py + (y - py) * (t + 0.1))
      px = x
      py = y
    }
    g.lineStyle(5, 0xff6b6b, 1)
    g.lineBetween(270, 112, 294, 136)
    g.lineBetween(294, 112, 270, 136)
  }
  g.fillStyle(0xe8f4ff, 1)
}

export class PlansScene extends MiniScene<PlansParams> {
  constructor() {
    super('MG_Plans')
  }

  create() {
    this.add.rectangle(0, 0, W, H, 0x0f2747).setOrigin(0)
    this.intro(
      `Énigme : ${TITRES[this.params.plan]}`,
      'Le plan est en morceaux. Touche chaque morceau\npour le faire tourner jusqu’à reconstituer le dessin.',
      0x1d4e89,
      () => this.start(),
    )
  }

  private start() {
    const key = `bp_${this.params.plan}`
    if (!this.textures.exists(key)) {
      const g = this.make.graphics({}, false)
      blueprint(g, this.params.plan)
      g.generateTexture(key, SIZE, SIZE)
      g.destroy()
    }
    const n = this.params.diff >= 3 ? 4 : 3
    const ts = SIZE / n
    const texture = this.textures.get(key)
    const x0 = W / 2 - SIZE / 2
    const y0 = 150
    const title = txt(this, W / 2, 50, TITRES[this.params.plan], 34, '#e8f4ff', { fontStyle: '700' }).setOrigin(0.5)
    const movesT = txt(this, W / 2, 100, '', 24, '#9cc4f0').setOrigin(0.5)
    let moves = 0
    const tiles: Phaser.GameObjects.Image[] = []
    for (let r = 0; r < n; r++)
      for (let c = 0; c < n; c++) {
        const fname = `t${n}_${r}_${c}`
        if (!texture.has(fname)) texture.add(fname, 0, c * ts, r * ts, ts, ts)
        const img = this.add.image(x0 + c * ts + ts / 2, y0 + r * ts + ts / 2, key, fname).setInteractive({ useHandCursor: true })
        let rot = Phaser.Math.Between(0, 3)
        if (r === 0 && c === 0 && rot === 0) rot = 1
        img.setData('rot', rot).setAngle(rot * 90)
        img.on('pointerup', () => {
          if (solved) return
          const nr = (img.getData('rot') + 1) % 4
          img.setData('rot', nr)
          moves++
          movesT.setText(`Rotations : ${moves}`)
          Sfx.click()
          this.tweens.add({ targets: img, angle: img.angle + 90, duration: 120, onComplete: () => img.setAngle(nr * 90) })
          check()
        })
        tiles.push(img)
      }
    const grid = this.add.graphics()
    grid.lineStyle(2, 0x0f2747, 1)
    for (let i = 0; i <= n; i++) {
      grid.lineBetween(x0 + i * ts, y0, x0 + i * ts, y0 + SIZE)
      grid.lineBetween(x0, y0 + i * ts, x0 + SIZE, y0 + i * ts)
    }
    let solved = false
    const min = tiles.reduce((s, t) => s + ((4 - t.getData('rot')) % 4), 0)
    const check = () => {
      if (!tiles.every((t) => t.getData('rot') === 0)) return
      solved = true
      this.time.delayedCall(300, () => {
        Sfx.fanfare()
        grid.destroy()
        this.tweens.add({ targets: tiles, scale: 1.02, yoyo: true, duration: 200 })
        const extra = moves - min
        const stars = extra <= 2 ? 3 : extra <= 10 ? 2 : 1
        this.time.delayedCall(900, () => this.finish(Math.max(10, 200 - extra * 8), stars, 'Le plan est reconstitué !'))
      })
    }
    movesT.setText('Rotations : 0')
    void title
    void button
    void C
    void drawRefuge
  }
}
