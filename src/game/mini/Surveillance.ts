import Phaser from 'phaser'
import { C, H, W } from '../constants'
import { MiniScene } from './base'
import { txt } from '../ui'
import { Sfx } from '../audio'
import { tex } from '../look'

export interface SurveillanceParams {
  titre: string
  diff: number
  lieu?: 'prairie' | 'neige' | 'refuge'
}

const BETISES = [
  { k: 'phone', msg: 'Pas de portable pendant le WOD !' },
  { k: 'spray', msg: 'On ne tague pas les rochers. Dix burpees.' },
  { k: 'snow', msg: 'Boule de neige ? Non : gainage, une minute.' },
  { k: 'gum', msg: 'Le chewing-gum, à la poubelle. On respire !' },
  { k: 'music', msg: 'On baisse la musique ! (Bon, pas trop, c’est motivant.)' },
]

export class SurveillanceScene extends MiniScene<SurveillanceParams> {
  private score = 0
  private errors = 0
  private missed = 0
  private total = 0

  constructor() {
    super('MG_Surveillance')
  }

  create() {
    this.score = this.errors = this.missed = this.total = 0
    const lieu = this.params.lieu ?? 'prairie'
    const sky = lieu === 'neige' ? 'sky_snow' : 'sky_day'
    this.add.image(0, 0, sky).setOrigin(0).setDisplaySize(W, H)
    this.add.image(0, 0, 'mtn_far').setOrigin(0)
    const g = this.add.graphics()
    g.fillStyle(lieu === 'neige' ? 0xf4f8ff : 0x6ab04c, 1)
    g.fillRect(0, 300, W, H - 300)
    g.fillStyle(lieu === 'neige' ? 0xdfeaf5 : 0x5a9a3f, 1)
    g.fillEllipse(W / 2, 760, W * 1.3, 300)
    this.add.image(150, 700, tex('marion', 'whistle')).setOrigin(0.5, 1).setScale(1.5)
    this.intro(
      `WOD : ${this.params.titre}`,
      'Marion coache les marmottes comme à la salle de crossfit.\nTouche celles qui trichent (portable, tag, chewing-gum, boule de neige…).\nNe dérange PAS celles qui s’entraînent avec leur kettlebell !',
      0x2a9d8f,
      () => this.start(),
    )
  }

  private start() {
    const d = this.params.diff
    const dur = 26 + d * 3
    const holes: { x: number; y: number; busy: boolean }[] = []
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) holes.push({ x: 360 + c * 230 + (r % 2) * 60, y: 380 + r * 110, busy: false })
    holes.forEach((h) => {
      const gg = this.add.graphics()
      gg.fillStyle(0x3b2a1e, 1)
      gg.fillEllipse(h.x, h.y + 26, 110, 30)
      gg.fillStyle(0x6b4a2e, 1)
      gg.fillEllipse(h.x, h.y + 32, 120, 18)
    })
    const scoreT = txt(this, W - 40, 30, '', 28, '#ffffff', { stroke: '#1d2a3a', strokeThickness: 6 }).setOrigin(1, 0)
    const timeT = txt(this, W / 2, 30, '', 34, '#ffffff', { stroke: '#1d2a3a', strokeThickness: 6, fontStyle: '700' }).setOrigin(0.5, 0)
    const upd = () => scoreT.setText(`Recadrées : ${this.score}   Erreurs : ${this.errors}`)
    upd()
    let left = dur
    timeT.setText(String(left))
    const spawn = () => {
      const free = holes.filter((h) => !h.busy)
      if (!free.length) return
      const h = Phaser.Utils.Array.GetRandom(free)
      h.busy = true
      const bad = Math.random() < 0.62
      const b = Phaser.Utils.Array.GetRandom(BETISES)
      if (bad) this.total++
      const c = this.add.container(h.x, h.y + 40)
      const m = this.add.image(0, 0, 'marmot').setOrigin(0.5, 1).setScale(1.3)
      c.add(m)
      const prop = this.add.graphics()
      if (bad) {
        if (b.k === 'phone') {
          prop.fillStyle(0x222222, 1)
          prop.fillRoundedRect(14, -52, 14, 24, 3)
          prop.fillStyle(0x6ab0de, 1)
          prop.fillRect(16, -49, 10, 17)
        } else if (b.k === 'spray') {
          prop.fillStyle(0xe63946, 1)
          prop.fillRoundedRect(16, -56, 12, 26, 3)
          prop.fillStyle(0x9b5de5, 0.7)
          prop.fillCircle(38, -60, 10)
        } else if (b.k === 'snow') {
          prop.fillStyle(0xffffff, 1)
          prop.fillCircle(24, -66, 11)
          prop.lineStyle(2, 0xb0c4d8, 1)
          prop.strokeCircle(24, -66, 11)
        } else if (b.k === 'gum') {
          prop.fillStyle(0xff7096, 1)
          prop.fillCircle(30, -58, 14)
        } else {
          prop.fillStyle(0x333333, 1)
          prop.fillRoundedRect(10, -60, 30, 22, 5)
          prop.fillStyle(0xf4b942, 1)
          prop.fillCircle(19, -49, 6)
          prop.fillCircle(32, -49, 6)
        }
      } else {
        // kettlebell
        prop.fillStyle(0x2b2b2b, 1)
        prop.fillCircle(24, -40, 13)
        prop.lineStyle(5, 0x2b2b2b, 1)
        prop.strokeCircle(24, -58, 8)
        prop.fillStyle(0xf06292, 1)
        prop.fillRect(18, -42, 12, 4)
      }
      c.add(prop)
      c.setSize(110, 110)
      c.setInteractive(new Phaser.Geom.Rectangle(-55, -110, 110, 110), Phaser.Geom.Rectangle.Contains)
      const stay = Math.max(650, 1600 - d * 160)
      this.tweens.add({ targets: c, y: h.y, duration: 150 })
      let hit = false
      c.on('pointerdown', () => {
        if (hit) return
        hit = true
        this.tweens.killTweensOf(c)
        if (bad) {
          this.score++
          Sfx.whistle()
          this.say(h.x, h.y - 120, b.msg, '#ffffff')
        } else {
          this.errors++
          Sfx.wrong()
          this.say(h.x, h.y - 120, 'Mais j’ai rien fait !', '#ff8a8a')
        }
        upd()
        this.tweens.add({ targets: c, y: h.y + 60, alpha: 0, duration: 200, onComplete: () => { c.destroy(); h.busy = false } })
      })
      this.time.delayedCall(stay, () => {
        if (hit || !c.active) return
        if (bad) this.missed++
        this.tweens.add({ targets: c, y: h.y + 60, duration: 150, onComplete: () => { c.destroy(); h.busy = false } })
      })
    }
    const spawner = this.time.addEvent({ delay: Math.max(380, 850 - d * 90), loop: true, callback: spawn })
    this.time.addEvent({
      delay: 1000,
      repeat: dur - 1,
      callback: () => {
        left--
        timeT.setText(String(left))
        if (left <= 0) {
          spawner.remove()
          const ratio = this.total ? this.score / this.total : 0
          const pts = Math.max(0, this.score * 10 - this.errors * 15)
          const stars = ratio > 0.75 && this.errors <= 1 ? 3 : ratio > 0.5 ? 2 : 1
          const com = ['Séance un peu chaotique… mais tout le monde a transpiré.', 'Bon WOD. Quelques burpees de pénalité, rien de grave.', 'Séance parfaite. Même Kevin a fini en sueur.']
          this.time.delayedCall(600, () => this.finish(pts, stars, com[stars - 1]))
        }
      },
    })
  }

  private say(x: number, y: number, s: string, color: string) {
    const t = txt(this, x, y, s, 20, color, { stroke: '#1d2a3a', strokeThickness: 5, align: 'center', wordWrap: { width: 260 } }).setOrigin(0.5).setDepth(100)
    this.tweens.add({ targets: t, y: y - 40, alpha: 0, duration: 1200, onComplete: () => t.destroy() })
  }
}

void C
