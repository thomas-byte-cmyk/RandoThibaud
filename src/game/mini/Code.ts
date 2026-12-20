import Phaser from 'phaser'
import { C, H, W } from '../constants'
import { MiniScene } from './base'
import { button, panel, txt } from '../ui'
import { Sfx } from '../audio'

export interface CodeParams {
  titre: string
  indice: string
  code: string // 4 chiffres
  aide: string // indice supplémentaire après 3 erreurs
}

export class CodeScene extends MiniScene<CodeParams> {
  constructor() {
    super('MG_Code')
  }

  create() {
    this.add.rectangle(0, 0, W, H, 0x2b2118).setOrigin(0)
    this.intro(`Énigme : ${this.params.titre}`, 'Un vieux cadenas à 4 molettes.\nLis bien l’indice, puis règle les chiffres\navec les flèches ▲ ▼ et touche « Ouvrir ».', 0x8e5a2f, () => this.start())
  }

  private start() {
    const p = this.params
    panel(this, 140, 40, W - 280, 150, C.cream)
    const clue = txt(this, W / 2, 115, p.indice, 26, C.inkS, { align: 'center', wordWrap: { width: W - 340 }, fontStyle: 'italic 500' }).setOrigin(0.5)
    void clue
    // cadenas
    const g = this.add.graphics()
    g.lineStyle(26, 0x8d939b, 1)
    g.beginPath()
    g.arc(W / 2, 290, 120, Math.PI, 0, false)
    g.strokePath()
    g.fillStyle(0xb08d57, 1)
    g.fillRoundedRect(W / 2 - 260, 280, 520, 260, 30)
    g.lineStyle(6, 0x7a5c32, 1)
    g.strokeRoundedRect(W / 2 - 260, 280, 520, 260, 30)
    const vals = [0, 0, 0, 0]
    const texts: Phaser.GameObjects.Text[] = []
    for (let i = 0; i < 4; i++) {
      const x = W / 2 - 180 + i * 120
      const w = this.add.graphics()
      w.fillStyle(0x1d2a3a, 1)
      w.fillRoundedRect(x - 44, 360, 88, 100, 12)
      texts.push(txt(this, x, 410, '0', 60, '#ffffff', { fontStyle: '700' }).setOrigin(0.5))
      const up = button(this, x, 322, '▲', () => set(i, 1), { w: 88, h: 52, color: 0x5a2e1a, size: 24 })
      const dn = button(this, x, 498, '▼', () => set(i, -1), { w: 88, h: 52, color: 0x5a2e1a, size: 24 })
      void up
      void dn
    }
    let sel = 0
    const set = (i: number, d: number) => {
      vals[i] = (vals[i] + d + 10) % 10
      texts[i].setText(String(vals[i]))
      Sfx.click()
    }
    const msg = txt(this, W / 2, 580, '', 24, '#ffd166').setOrigin(0.5)
    let errors = 0
    let done = false
    const open = () => {
      if (done) return
      if (vals.join('') === p.code) {
        done = true
        Sfx.fanfare()
        msg.setText('Clic ! Le cadenas s’ouvre.')
        this.tweens.add({ targets: g, y: -30, duration: 400 })
        const stars = errors === 0 ? 3 : errors <= 2 ? 2 : 1
        this.time.delayedCall(1000, () => this.finish(Math.max(20, 150 - errors * 30), stars, errors === 0 ? 'Du premier coup ! Sherlock en chaussures de rando.' : 'Ouvert ! Il fallait juste insister un peu.'))
      } else {
        errors++
        Sfx.wrong()
        this.cameras.main.shake(150, 0.006)
        msg.setText(errors >= 3 ? `Toujours fermé… Indice : ${p.aide}` : 'Ça ne bouge pas. Réfléchis encore.')
      }
    }
    button(this, W / 2, 650, 'Ouvrir', open, { w: 260, h: 64, color: C.teal })
    this.input.keyboard?.on('keydown', (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) {
        vals[sel] = parseInt(e.key, 10)
        texts[sel].setText(e.key)
        sel = (sel + 1) % 4
      } else if (e.code === 'Enter') open()
    })
  }
}
