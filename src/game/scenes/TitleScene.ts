import Phaser from 'phaser'
import { C, H, W } from '../constants'
import { Save } from '../save'
import { button, fadeIn, fullscreenButton, goto, parallax, toggleFullscreen, txt } from '../ui'
import { Sfx } from '../audio'
import { anim, tex } from '../look'
import { confirm } from './overlays'
import { drawRefuge, REFUGE_H, REFUGE_W } from '../art/refuge'
import { make } from '../art/util'
import { finished } from '../story/progress'

export class TitleScene extends Phaser.Scene {
  private bg!: ReturnType<typeof parallax>
  constructor() {
    super('Title')
  }
  create() {
    fadeIn(this)
    this.bg = parallax(this, finished() ? 'sunset' : 'day')
    this.add.image(1010, 720, 'cervin').setOrigin(0.5, 1).setDepth(-85).setScale(1.1).setAlpha(0.95)
    const key = 'refuge_title'
    if (this.textures.exists(key)) this.textures.remove(key)
    make(this, key, REFUGE_W, REFUGE_H, (g) => drawRefuge(g, (id) => Save.hasUpgrade(id)))
    this.add.image(250, 655, key).setOrigin(0.5, 450 / REFUGE_H).setScale(0.62).setDepth(-60)
    const ground = this.add.graphics().setDepth(-50)
    ground.fillStyle(C.grass, 1)
    ground.fillEllipse(W / 2, H + 60, W * 1.6, 260)
    ground.fillStyle(C.grassD, 1)
    ground.fillEllipse(W / 2, H + 110, W * 1.4, 220)
    for (const [x, s] of [
      [40, 0.9],
      [470, 0.7],
      [1200, 1],
      [1100, 0.8],
    ] as const)
      this.add.image(x, 660, 'sapin').setOrigin(0.5, 1).setScale(s).setDepth(-55)
    this.add.image(1160, 650, 'ibex').setOrigin(0.5, 1).setFlipX(true).setDepth(-54)
    this.add.image(430, 655, 'marmot').setOrigin(0.5, 1).setDepth(-54)

    const th = this.add.sprite(600, 650, tex('thibaud', 'idle0')).setOrigin(0.5, 1).setScale(1.5).play(anim('thibaud', 'idle'))
    this.add.sprite(735, 652, tex('marion', 'idle0')).setOrigin(0.5, 1).setScale(1.38).play(anim('marion', 'idle')).setFlipX(true)
    this.tweens.add({ targets: [th], y: 642, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })

    const t1 = txt(this, W / 2, 78, 'LES ALPES N’ONT QU’À', 64, '#ffffff', { stroke: '#d62828', strokeThickness: 12, fontStyle: '700' }).setOrigin(0.5)
    const t2 = txt(this, W / 2, 158, 'BIEN SE TENIR !', 84, '#ffffff', { stroke: '#d62828', strokeThickness: 14, fontStyle: '700' }).setOrigin(0.5)
    ;[t1, t2].forEach((t) => t.setShadow(0, 8, 'rgba(0,0,0,0.35)', 0, true, true))
    this.tweens.add({ targets: t2, scale: 1.04, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' })
    txt(this, W / 2, 232, 'Une aventure de Thibaud & Marion', 32, C.inkS, { stroke: '#ffffff', strokeThickness: 7, fontStyle: '700' }).setOrigin(0.5)

    const has = Save.hasProgress()
    button(this, W / 2, 330, has ? 'Continuer' : 'Commencer', () => {
      Sfx.unlock()
      // sur téléphone, on passe directement en plein écran
      if (!this.sys.game.device.os.desktop && !this.scale.isFullscreen) toggleFullscreen(this)
      goto(this, 'Map')
    }, { w: 340, h: 80, size: 36 })
    if (has)
      button(this, W / 2, 420, 'Nouvelle partie', async () => {
        if (await confirm(this, 'Tout recommencer ?\nToute la progression sera effacée.', 'Effacer', 'Annuler')) {
          Save.reset()
          this.scene.restart()
        }
      }, { w: 300, h: 60, size: 24, color: C.ink })
    const snd = button(this, W - 70, 50, Sfx.isMuted() ? 'Son : non' : 'Son : oui', () => {
      const m = Sfx.toggle()
      snd.label.setText(m ? 'Son : non' : 'Son : oui')
    }, { w: 120, h: 50, size: 18, color: C.ink })
    fullscreenButton(this, W - 250, 50, { w: 220 })

    txt(this, W - 20, H - 16, 'Un cadeau de Thomas', 20, '#ffffff', { stroke: '#1d2a3a', strokeThickness: 4 }).setOrigin(1, 1)
    if (this.sys.game.device.os.desktop) txt(this, 20, H - 16, 'Clavier : flèches + Espace, E pour agir, Tab pour changer de personnage', 18, '#ffffff', { stroke: '#1d2a3a', strokeThickness: 4 }).setOrigin(0, 1)
  }

  update(_t: number, dt: number) {
    this.bg.update(this.cameras.main, dt)
  }
}
