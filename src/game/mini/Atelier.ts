import Phaser from 'phaser'
import { C, H, W } from '../constants'
import { MiniScene } from './base'
import { panel, txt } from '../ui'
import { Sfx } from '../audio'
import { tex } from '../look'

export interface AtelierParams {
  titre: string // ex : « La porte du refuge »
  diff: number // 1..5
}

type Round = 'coupe' | 'clous' | 'tenon'

export class AtelierScene extends MiniScene<AtelierParams> {
  private scores: number[] = []
  private layer!: Phaser.GameObjects.Container
  private info!: Phaser.GameObjects.Text
  private roundT!: Phaser.GameObjects.Text

  constructor() {
    super('MG_Atelier')
  }

  create() {
    this.scores = []
    this.add.rectangle(0, 0, W, H, 0xd9a066).setOrigin(0)
    const g = this.add.graphics()
    g.lineStyle(3, 0xb07a43, 1)
    for (let y = 0; y < H; y += 46) g.lineBetween(0, y, W, y)
    g.fillStyle(0x8e5a2f, 1)
    g.fillRect(0, 600, W, 120)
    this.add.image(120, 690, tex('thibaud', 'hammer0')).setOrigin(0.5, 1).setScale(1.5)
    this.intro(
      `Atelier : ${this.params.titre}`,
      'Thibaud au travail !\nCoupe au bon centimètre, plante les clous au bon moment\net trouve la pièce qui s’emboîte.\nTouche l’écran (ou Espace) au bon moment.',
      0xc8382c,
      () => this.start(),
    )
  }

  private start() {
    this.roundT = txt(this, W / 2, 40, '', 30, '#ffffff', { stroke: '#5a2e1a', strokeThickness: 6, fontStyle: '700' }).setOrigin(0.5)
    this.info = txt(this, W / 2, 90, '', 26, C.inkS, { fontStyle: '600' }).setOrigin(0.5)
    const d = this.params.diff
    const n = 3 + Math.min(3, Math.floor(d / 2))
    const kinds: Round[] = []
    const base: Round[] = ['coupe', 'clous', 'tenon']
    for (let i = 0; i < n; i++) kinds.push(base[i % 3])
    void this.play(kinds)
  }

  private async play(kinds: Round[]) {
    for (let i = 0; i < kinds.length; i++) {
      this.roundT.setText(`Étape ${i + 1} / ${kinds.length}`)
      this.layer?.destroy()
      this.layer = this.add.container(0, 0)
      const s = kinds[i] === 'coupe' ? await this.coupe() : kinds[i] === 'clous' ? await this.clous() : await this.tenon()
      this.scores.push(s)
      await this.wait(500)
    }
    this.layer?.destroy()
    const avg = Math.round(this.scores.reduce((a, b) => a + b, 0) / this.scores.length)
    const stars = avg >= 80 ? 3 : avg >= 55 ? 2 : 1
    const comments = ['Ça tient. Globalement. Si on ne s’appuie pas dessus.', 'Du travail propre. Le compagnon du devoir approuve.', 'Un chef-d’œuvre. Thibaud en a la larme à l’œil.']
    this.finish(avg * kinds.length, stars, comments[stars - 1])
  }

  private wait(ms: number) {
    return new Promise<void>((r) => this.time.delayedCall(ms, r))
  }

  /** attend un appui (clic, toucher, Espace, Entrée) */
  private tap(cb: () => void) {
    const zone = this.add.zone(0, 0, W, H).setOrigin(0).setInteractive()
    this.layer.add(zone)
    const onKey = (e: KeyboardEvent) => {
      if (['Space', 'Enter', 'KeyE'].includes(e.code)) cb()
    }
    zone.on('pointerdown', cb)
    this.input.keyboard?.on('keydown', onKey)
    return () => {
      zone.destroy()
      this.input.keyboard?.off('keydown', onKey)
    }
  }

  // ---------- 1. Coupe au centimètre ----------
  private coupe() {
    return new Promise<number>((resolve) => {
      const d = this.params.diff
      const target = Phaser.Math.Between(40, 180)
      this.info.setText(`Coupe la planche à ${target} cm !`)
      const x0 = 190
      const len = 900
      const y = 330
      const g = this.add.graphics()
      g.fillStyle(0xe0b07a, 1)
      g.fillRect(x0, y - 50, len, 100)
      g.lineStyle(2, 0xc8894f, 1)
      for (let k = 0; k < 6; k++) g.lineBetween(x0, y - 40 + k * 16, x0 + len, y - 36 + k * 16)
      g.fillStyle(0xf4d35e, 1)
      g.fillRect(x0, y + 50, len, 40)
      g.lineStyle(2, 0x1d2a3a, 1)
      for (let cm = 0; cm <= 200; cm += 5) {
        const x = x0 + (cm / 200) * len
        g.lineBetween(x, y + 50, x, y + 50 + (cm % 10 === 0 ? 20 : 10))
      }
      this.layer.add(g)
      for (let cm = 0; cm <= 200; cm += 20) this.layer.add(txt(this, x0 + (cm / 200) * len, y + 80, String(cm), 16, C.inkS).setOrigin(0.5, 0))
      if (d <= 3) {
        const m = this.add.graphics()
        m.lineStyle(3, 0xd62828, d <= 1 ? 1 : 0.4)
        const tx = x0 + (target / 200) * len
        for (let yy = y - 60; yy < y + 50; yy += 12) m.lineBetween(tx, yy, tx, yy + 6)
        this.layer.add(m)
      }
      const saw = this.add.image(x0, y - 70, 'item_scie').setScale(1.2).setAngle(90)
      this.layer.add(saw)
      let t = Math.random() * 3
      const speed = 0.0012 + d * 0.0005
      const tick = (_: number, dt: number) => {
        t += dt * speed
        saw.x = x0 + (Math.sin(t) * 0.5 + 0.5) * len
      }
      this.events.on('update', tick)
      const off = this.tap(() => {
        off()
        this.events.off('update', tick)
        const cm = ((saw.x - x0) / len) * 200
        const err = Math.abs(cm - target)
        Sfx.swoosh()
        const cut = this.add.graphics()
        cut.lineStyle(4, 0x1d2a3a, 1)
        cut.lineBetween(saw.x, y - 55, saw.x, y + 55)
        this.layer.add(cut)
        const score = Math.max(0, Math.round(100 - err * 6))
        const msg = err < 1.5 ? `${cm.toFixed(1)} cm. Au millimètre !` : err < 5 ? `${cm.toFixed(1)} cm. Bien coupé.` : err < 12 ? `${cm.toFixed(1)} cm. « Ça se rattrape au rabot. »` : `${cm.toFixed(1)} cm… On dira que c’est voulu.`
        this.info.setText(msg)
        if (err < 5) Sfx.pickup()
        else Sfx.wrong()
        this.time.delayedCall(900, () => resolve(score))
      })
    })
  }

  // ---------- 2. Clous au bon moment ----------
  private clous() {
    return new Promise<number>((resolve) => {
      const d = this.params.diff
      this.info.setText('Plante 3 clous : tape quand le marteau est dans le vert !')
      const x0 = W / 2 - 320
      const bw = 640
      const bar = this.add.graphics()
      const cursor = this.add.image(0, 340, 'item_marteau').setScale(1)
      const nails = txt(this, W / 2, 420, '', 30, C.redS).setOrigin(0.5)
      this.layer.add([bar, cursor, nails])
      let zoneX = 0
      const zoneW = Math.max(60, 130 - d * 14)
      const newZone = () => {
        zoneX = x0 + Phaser.Math.Between(30, bw - zoneW - 30)
        bar.clear()
        bar.fillStyle(0xfff6e5, 1)
        bar.fillRoundedRect(x0, 300, bw, 44, 12)
        bar.fillStyle(0x6ab04c, 1)
        bar.fillRoundedRect(zoneX, 300, zoneW, 44, 10)
        bar.lineStyle(3, C.ink, 1)
        bar.strokeRoundedRect(x0, 300, bw, 44, 12)
      }
      newZone()
      let hits = 0
      let tries = 0
      let t = 0
      let speed = 0.0022 + d * 0.0004
      const draw = () => nails.setText('Clous : ' + [0, 1, 2].map((i) => (i < hits ? '●' : '○')).join(' '))
      draw()
      const tick = (_: number, dt: number) => {
        t += dt * speed
        cursor.x = x0 + (Math.sin(t) * 0.5 + 0.5) * bw
      }
      this.events.on('update', tick)
      let lock = false
      const off = this.tap(() => {
        if (lock) return
        lock = true
        this.time.delayedCall(220, () => (lock = false))
        tries++
        this.tweens.add({ targets: cursor, angle: -60, yoyo: true, duration: 90 })
        if (cursor.x > zoneX && cursor.x < zoneX + zoneW) {
          hits++
          Sfx.hammer()
          this.cameras.main.shake(80, 0.004)
          speed += 0.0006
          draw()
          if (hits >= 3) {
            off()
            this.events.off('update', tick)
            this.time.delayedCall(400, () => resolve(Math.max(20, 100 - (tries - 3) * 20)))
            return
          }
          newZone()
        } else {
          Sfx.wrong()
          this.info.setText(Phaser.Utils.Array.GetRandom(['Aïe, le pouce !', 'Le clou est tordu. Il ne le dira à personne.', 'C’est le bois qui a bougé.']))
        }
      })
    })
  }

  // ---------- 3. Tenon et mortaise ----------
  private tenon() {
    return new Promise<number>((resolve) => {
      const d = this.params.diff
      this.info.setText('Quelle pièce s’emboîte dans la mortaise ?')
      const cols = 4 + (d >= 4 ? 1 : 0)
      const pattern = Array.from({ length: cols }, () => Phaser.Math.Between(1, 3))
      const decoy = () => {
        const p = [...pattern]
        const i = Phaser.Math.Between(0, cols - 1)
        p[i] = ((p[i] + Phaser.Math.Between(0, 1)) % 3) + 1
        if (p.join() === pattern.join()) p[i] = (p[i] % 3) + 1
        return p
      }
      const options = Phaser.Utils.Array.Shuffle([pattern, decoy(), decoy()])
      const cw = 36
      // mortaise (le creux)
      const mg = this.add.graphics()
      const mx = W / 2 - (cols * cw) / 2
      mg.fillStyle(0xa0612e, 1)
      mg.fillRect(mx - 40, 150, cols * cw + 80, 150)
      mg.fillStyle(0x3b2a1e, 1)
      pattern.forEach((h, i) => mg.fillRect(mx + i * cw, 300 - h * 30, cw, h * 30))
      mg.lineStyle(3, 0x5a2e1a, 1)
      mg.strokeRect(mx - 40, 150, cols * cw + 80, 150)
      this.layer.add(mg)
      const limit = Math.max(2500, 7000 - d * 900)
      const timer = this.add.graphics()
      this.layer.add(timer)
      let elapsed = 0
      let over = false
      const choose = (k: number) => {
        if (over) return
        over = true
        this.events.off('update', tick)
        const ok = options[k] === pattern
        if (ok) {
          Sfx.hammer()
          Sfx.pickup()
          this.info.setText('Ça s’emboîte parfaitement. Clac !')
        } else {
          Sfx.wrong()
          this.info.setText('Ça ne rentre pas. Thibaud tape quand même un peu dessus.')
        }
        this.time.delayedCall(900, () => resolve(ok ? Math.round(100 - (elapsed / limit) * 40) : 25))
      }
      options.forEach((opt, k) => {
        const ox = 240 + k * 400
        const c = this.add.container(ox, 470)
        const pg = this.add.graphics()
        pg.fillStyle(0xfff6e5, 1)
        pg.fillRoundedRect(-150, -90, 300, 200, 16)
        pg.lineStyle(3, C.ink, 1)
        pg.strokeRoundedRect(-150, -90, 300, 200, 16)
        const px = -(cols * cw) / 2
        pg.fillStyle(0xe0b07a, 1)
        pg.fillRect(px - 30, 20, cols * cw + 60, 70)
        opt.forEach((h, i) => pg.fillRect(px + i * cw, 20 - h * 30, cw, h * 30))
        pg.lineStyle(2, 0xa0612e, 1)
        pg.strokeRect(px - 30, 20, cols * cw + 60, 70)
        c.add(pg)
        c.add(txt(this, 0, -70, `${k + 1}`, 24, C.inkS, { fontStyle: '700' }).setOrigin(0.5))
        c.setSize(300, 200).setInteractive({ useHandCursor: true })
        c.on('pointerup', () => choose(k))
        this.layer.add(c)
      })
      const onKey = (e: KeyboardEvent) => {
        const n = parseInt(e.key, 10)
        if (n >= 1 && n <= 3) {
          this.input.keyboard?.off('keydown', onKey)
          choose(n - 1)
        }
      }
      this.input.keyboard?.on('keydown', onKey)
      const tick = (_: number, dt: number) => {
        elapsed += dt
        timer.clear()
        timer.fillStyle(0x1d2a3a, 0.3)
        timer.fillRoundedRect(W / 2 - 200, 120, 400, 14, 7)
        timer.fillStyle(elapsed > limit * 0.7 ? 0xd62828 : 0x2a9d8f, 1)
        timer.fillRoundedRect(W / 2 - 200, 120, Math.max(14, 400 * (1 - elapsed / limit)), 14, 7)
        if (elapsed >= limit) {
          this.input.keyboard?.off('keydown', onKey)
          if (!over) {
            over = true
            this.events.off('update', tick)
            Sfx.wrong()
            this.info.setText('Trop tard ! Fritz aurait déjà fini.')
            this.time.delayedCall(900, () => resolve(15))
          }
        }
      }
      this.events.on('update', tick)
    })
  }
}

void panel
