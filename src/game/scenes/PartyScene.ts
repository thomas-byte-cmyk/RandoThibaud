import Phaser from 'phaser'
import { C, H, W } from '../constants'
import { Save } from '../save'
import { button, Dialogue, txt, unlockAchievement } from '../ui'
import { Sfx } from '../audio'
import { PERSO } from '../config'
import { make } from '../art/util'
import { drawRefuge, REFUGE_H, REFUGE_W } from '../art/refuge'
import { parseLines } from './ZoneScene'
import { autotest } from './overlays'
import { closeDay, finished } from '../story/progress'
import { UPGRADES } from '../story/upgrades'

/** La grande fête de réouverture : cinématique finale + générique */
export class PartyScene extends Phaser.Scene {
  private dlg!: Dialogue
  private th!: Phaser.GameObjects.Sprite
  private ma!: Phaser.GameObjects.Sprite
  private crowd: Phaser.GameObjects.Image[] = []
  constructor() {
    super('Party')
  }

  create() {
    this.crowd = []
    this.cameras.main.fadeIn(1500, 255, 255, 255)
    this.dlg = new Dialogue(this)
    const sky = this.add.image(0, 0, 'sky_sunset').setOrigin(0).setDisplaySize(W, H)
    const night = this.add.image(0, 0, 'sky_night').setOrigin(0).setDisplaySize(W, H).setAlpha(0)
    const stars = this.add.image(0, 0, 'stars').setOrigin(0).setAlpha(0)
    this.add.image(0, 0, 'mtn_far_sunset').setOrigin(0)
    this.add.image(1050, 520, 'cervin').setOrigin(0.5, 1).setScale(0.7).setTint(0xffc0b0)
    this.add.image(0, 120, 'mtn_mid_sunset').setOrigin(0)
    const g = this.add.graphics()
    g.fillStyle(0x5f9e4a, 1)
    g.fillRect(0, 560, W, 160)
    g.fillStyle(0x4a8a35, 1)
    g.fillRect(0, 640, W, 80)

    // le refuge dans toute sa splendeur
    const key = 'refuge_party'
    if (this.textures.exists(key)) this.textures.remove(key)
    make(this, key, REFUGE_W, REFUGE_H, (gg) => drawRefuge(gg, () => true))
    this.add.image(W / 2, 600, key).setOrigin(0.5, 450 / REFUGE_H).setScale(0.95)
    txt(this, W / 2 - 28, 600 - 450 * 0.95 + 223 * 0.95, 'REFUGE DES DEUX-SAPINS', 14, '#fff6e5', { fontStyle: '700' }).setOrigin(0.5)
    for (const lx of [160, 300, 980, 1120]) {
      const l = this.add.image(lx, 520, 'lantern').setScale(1.3)
      this.tweens.add({ targets: l, alpha: 0.7, yoyo: true, repeat: -1, duration: 700 + lx })
    }

    // tout le monde est là
    const guests: [string, number, number?][] = [
      ['npc_zbinden', 110],
      ['npc_rosli', 210],
      ['npc_gaston', 300],
      ['npc_fritz', 385],
      ['npc_lina', 900],
      ['npc_ueli', 990],
      ['npc_kalin', 1085],
      ['npc_villageois1', 1170],
      ['npc_villageois2', 1250],
    ]
    for (const [k, x] of guests) {
      const im = this.add.image(x, 650, k).setOrigin(0.5, 1).setScale(0.85).setFlipX(x > W / 2)
      this.tweens.add({ targets: im, y: 646, yoyo: true, repeat: -1, duration: 500 + Math.random() * 300, delay: Math.random() * 400 })
      this.crowd.push(im)
    }
    for (let i = 0; i < 6; i++) {
      const m = this.add.image(470 + i * 38, 660, i === 2 ? 'kevin' : 'marmot').setOrigin(0.5, 1).setScale(i === 2 ? 1.2 : 0.9)
      this.tweens.add({ targets: m, y: 650, yoyo: true, repeat: -1, duration: 300 + i * 40 })
    }
    const bernard = this.add.image(1400, 640, 'ibex').setOrigin(0.5, 1).setFlipX(true)

    const outfitT = Save.get().unlockedOutfits.includes('fete_t') ? 'fete_t' : Save.get().outfits.thibaud
    const outfitM = Save.get().unlockedOutfits.includes('fete_m') ? 'fete_m' : Save.get().outfits.marion
    this.th = this.add.sprite(W / 2 - 60, 670, `thibaud_${outfitT}_idle0`).setOrigin(0.5, 1).setScale(1.25)
    this.ma = this.add.sprite(W / 2 + 60, 670, `marion_${outfitM}_idle0`).setOrigin(0.5, 1).setScale(1.15).setFlipX(true)
    this.th.play(`thibaud_${outfitT}-idle`)
    this.ma.play(`marion_${outfitM}-idle`)

    void this.run(sky, night, stars, bernard, outfitT, outfitM)
  }

  private wait(ms: number) {
    return new Promise<void>((r) => this.time.delayedCall(ms, r))
  }

  private talk(...l: string[]) {
    return this.dlg.play(parseLines(l))
  }

  private async run(_sky: Phaser.GameObjects.Image, night: Phaser.GameObjects.Image, stars: Phaser.GameObjects.Image, bernard: Phaser.GameObjects.Image, oT: string, oM: string) {
    await this.wait(1600)
    await this.talk(
      'N> Toute la vallée est montée au refuge. Il y a des croissants, de la fondue, des marmottes et un bouquetin qui n’a pas été invité.',
      'Z> Mesdames et messieurs, chers habitants de Bärgdorf, chères marmottes… Je peux enfin lever le secret professionnel.',
      'Z> Rosa Brügger m’avait confié une dernière lettre, à lire le jour où le refuge rouvrirait.',
      'R> « Si vous entendez ceci, c’est que le refuge est de nouveau plein de rires. Merci à vous deux. Il est à vous, maintenant. Pour de vrai. »',
      'M> …',
      'T> On va en prendre soin. Promis.',
    )
    this.tweens.add({ targets: [night, stars], alpha: 1, duration: 6000 })
    await this.talk(
      'RO> J’ai fait quatre cents croissants. Et une tarte aux noix en forme de refuge !',
      'F> J’ai scié un banc. Pour deux.',
      'G> Pour trois !',
      'F> …Pour trois.',
      'G> Petit conseil pour la fête : dansez avec vos chaussures de ski, ça donne du rythme.',
      'U> Mesdames, messieurs : le meilleur skieur des Alpes est… (regarde Thibaud et Marion) …ex aequo. Pour cette année seulement.',
      'L> Le refuge est inscrit sur la carte des guides. Première nuit réservée : moi.',
      'KA> (tamponne le livre d’or) Conforme. Et… très joli.',
      'K> Les gars ont préparé un truc. Un, deux, trois…',
    )
    for (let i = 0; i < 3; i++) {
      Sfx.whistle()
      await this.wait(380)
    }
    // Monsieur Bernard arrive… et mange le ruban
    this.tweens.add({ targets: bernard, x: W / 2 + 190, duration: 1800 })
    await this.wait(1900)
    await this.talk('B> …', 'N> Monsieur Bernard mange le ruban d’inauguration. Lentement. En vous regardant dans les yeux.', 'M> Bon. Le ruban est coupé. Enfin… mangé. C’est officiel !', 'T> Il manque une chose. Le cor des Alpes.')

    // le cor
    Sfx.alphorn()
    this.th.play(`thibaud_${oT}-cheer`)
    this.cameras.main.shake(5800, 0.0015)
    await this.wait(1200)
    this.fireworks()
    await this.wait(4800)
    this.ma.play(`marion_${oM}-cheer`)
    Sfx.fanfare()
    this.add.particles(W / 2, -10, 'confetti', { x: { min: -W / 2, max: W / 2 }, speedY: { min: 120, max: 260 }, speedX: { min: -60, max: 60 }, rotate: { min: 0, max: 360 }, lifespan: 5000, quantity: 2, frequency: 60, tint: [0xd62828, 0xf4b942, 0x2a9d8f, 0xffffff] })
    await this.talk(
      'N> Le son du cor roule dans toute la vallée, jusqu’au sommet sans nom. Quelque part, on jurerait entendre deux rires.',
      'M> Tu te rends compte ? Il y a dix-huit jours, on avait juste une lettre.',
      'T> Et maintenant, on a un refuge, une vallée entière… et un bouquetin.',
      'M> Les Alpes n’ont qu’à bien se tenir.',
      'T> Elles se tiennent très bien, je trouve.',
    )
    // carte finale
    if (!finished()) {
      UPGRADES.forEach((u) => Save.addUpgrade(u.id))
      Save.markDone('d18.fete')
      closeDay()
    }
    unlockAchievement(this, 'fin')
    await this.wait(800)
    await this.finalCard()
    await this.credits()
  }

  private fireworks() {
    const colors = [0xf4b942, 0xd62828, 0x2a9d8f, 0xffffff, 0xff7096]
    this.time.addEvent({
      delay: 650,
      repeat: 40,
      callback: () => {
        const x = 150 + Math.random() * (W - 300)
        const y = 80 + Math.random() * 200
        Sfx.firework()
        this.add
          .particles(x, y, 'spark', { speed: { min: 80, max: 240 }, lifespan: 1200, quantity: 40, scale: { start: 0.9, end: 0 }, tint: Phaser.Utils.Array.GetRandom(colors), gravityY: 120, emitting: false })
          .setDepth(5)
          .explode(40)
      },
    })
  }

  private finalCard() {
    return new Promise<void>((resolve) => {
      const shade = this.add.rectangle(0, 0, W, H, 0x0f1d33, 0).setOrigin(0).setDepth(3000)
      this.tweens.add({ targets: shade, fillAlpha: 0.8, duration: 1200 })
      const p = txt(this, W / 2, 200, PERSO.phraseFinale, 30, '#ffffff', { align: 'center', lineSpacing: 10 }).setOrigin(0.5).setDepth(3001).setAlpha(0)
      const m = txt(this, W / 2, 400, PERSO.messageFinal, 34, C.goldS, { align: 'center', lineSpacing: 10, fontStyle: '700' }).setOrigin(0.5).setDepth(3001).setAlpha(0)
      const s = txt(this, W / 2, 530, PERSO.signature, 30, '#ffffff').setOrigin(0.5).setDepth(3001).setAlpha(0)
      this.tweens.add({ targets: p, alpha: 1, duration: 1200, delay: 800 })
      this.tweens.add({ targets: m, alpha: 1, duration: 1200, delay: 3200 })
      this.tweens.add({ targets: s, alpha: 1, duration: 1200, delay: 4800 })
      this.time.delayedCall(autotest() ? 100 : 6500, () => {
        const b = button(this, W / 2, 630, 'Le générique', () => {
          ;[shade, p, m, s, b].forEach((o) => o.destroy())
          resolve()
        }, { w: 300, h: 64, color: C.red }).setDepth(3002)
        if (autotest()) b.emit('pointerup')
      })
    })
  }

  private async credits() {
    const bg = this.add.rectangle(0, 0, W, H, 0x0f1d33, 0.92).setOrigin(0).setDepth(3000)
    const lines = [
      'LES ALPES N’ONT QU’À BIEN SE TENIR !',
      '',
      'avec',
      'Thibaud — charpentier, répare tout (en bois)',
      '(et tous les deux : crossfit, ski et rando)',
      'Marion — secrétaire, organise tout (même les marmottes)',
      '',
      'Maître Zbinden — notaire et gardien du secret',
      'Mme Rösli — boulangère, 400 croissants',
      'Gaston — conseiller (à ne jamais écouter)',
      'Fritz — scieur, grogne avec amour',
      'Ueli — meilleur skieur des Alpes (d’après Ueli)',
      'Lina — guide de montagne',
      'L’inspecteur Kälin — conforme',
      'Kevin et sa bande — marmottes',
      'Monsieur Bernard — dans son propre rôle',
      '',
      'et, pour toujours,',
      'Rosa & Anselme',
      '',
      `Un cadeau de Thomas`,
      '',
      'Le refuge reste ouvert :',
      'edelweiss, panoramas et conseils de Gaston vous attendent.',
    ]
    const t = txt(this, W / 2, H + 20, lines.join('\n'), 28, '#ffffff', { align: 'center', lineSpacing: 12 }).setOrigin(0.5, 0).setDepth(3001)
    t.setText(lines.join('\n'))
    await new Promise<void>((r) => this.tweens.add({ targets: t, y: -t.height + 260, duration: autotest() ? 500 : 26000, ease: 'Linear', onComplete: () => r() }))
    const b = button(this, W / 2, H - 90, 'Explorer librement', () => {
      this.cameras.main.fadeOut(600, 15, 29, 51)
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Map'))
    }, { w: 360, h: 72, color: C.teal }).setDepth(3002)
    void b
    void bg
  }
}
