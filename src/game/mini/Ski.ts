import Phaser from 'phaser'
import { C, H, W } from '../constants'
import { MiniScene } from './base'
import { Controls, floatText, parallax, say, txt } from '../ui'
import { Save } from '../save'
import { Sfx } from '../audio'
import { tex } from '../look'

export interface SkiParams {
  titre: string
  diff: number
  rival?: boolean // course contre Ueli
  nuit?: boolean
}

const SLOPE = 0.3
const gy = (x: number) => 300 + x * SLOPE + 40 * Math.sin(x / 650) + 18 * Math.sin(x / 210)
const slopeAt = (x: number) => SLOPE + (40 / 650) * Math.cos(x / 650) + (18 / 210) * Math.cos(x / 210)

interface Obs {
  x: number
  w: number
  h: number
  img: Phaser.GameObjects.Image
  kind: 'obs' | 'ramp' | 'bonus'
  done: boolean
  air: number
}

export class SkiMini extends MiniScene<SkiParams> {
  private ctl!: Controls
  private bg!: ReturnType<typeof parallax>
  private th!: Phaser.GameObjects.Sprite
  private ma!: Phaser.GameObjects.Sprite
  private ueli?: Phaser.GameObjects.Sprite
  private ux = 0
  private uCrash = 0
  private px = 200
  private py = 0
  private vy = 0
  private speed = 0
  private onGround = true
  private crashed = 0
  private running = false
  private falls = 0
  private bonus = 0
  private tricks = 0
  private objs: Obs[] = []
  private trail: { x: number; y: number; r: number; tex: string }[] = []
  private progress!: Phaser.GameObjects.Graphics
  private finished = false
  private spinning = false
  private puff!: Phaser.GameObjects.Particles.ParticleEmitter
  private L = 12000
  private t0 = 0
  private timeT!: Phaser.GameObjects.Text

  constructor() {
    super('MG_Ski')
  }

  create() {
    const d = this.params.diff
    this.L = 9000 + d * 2000
    Object.assign(this, { px: 200, vy: 0, speed: 0, onGround: true, crashed: 0, running: false, falls: 0, bonus: 0, tricks: 0, objs: [], trail: [], finished: false, spinning: false, ux: 120, uCrash: 0 })
    this.bg = parallax(this, this.params.nuit ? 'night' : 'snow')
    this.drawSlope()
    this.placeStuff()
    this.py = gy(this.px)
    if (this.params.rival) this.ueli = this.add.sprite(this.ux, gy(this.ux), 'ueli_ski').setOrigin(0.5, 0.96).setDepth(18)
    this.ma = this.add.sprite(this.px - 120, gy(this.px - 120), tex('marion', 'ski')).setOrigin(0.5, 0.96).setDepth(19).setScale(0.92)
    this.th = this.add.sprite(this.px, this.py, tex('thibaud', 'ski')).setOrigin(0.5, 0.96).setDepth(20)
    this.puff = this.add.particles(0, 0, 'puff', { speed: { min: 40, max: 160 }, angle: { min: 180, max: 300 }, lifespan: 500, scale: { start: 0.6, end: 0 }, alpha: { start: 0.9, end: 0 }, emitting: false }).setDepth(21)
    this.add.particles(0, 0, 'puff', { x: { min: 0, max: W }, y: -10, lifespan: 6000, speedY: { min: 30, max: 80 }, speedX: { min: -60, max: -20 }, scale: { min: 0.1, max: 0.3 }, alpha: 0.8, frequency: 90 }).setScrollFactor(0).setDepth(30)
    this.progress = this.add.graphics().setScrollFactor(0).setDepth(1301)
    this.timeT = txt(this, W - 30, 20, '', 30, '#ffffff', { stroke: '#1d2a3a', strokeThickness: 6, fontStyle: '700' }).setOrigin(1, 0).setScrollFactor(0).setDepth(1301)
    this.ctl = new Controls(this, { vertical: true })
    this.updateCamera(1)
    const rules = this.params.rival
      ? 'Course contre Ueli, « le meilleur skieur des Alpes ».\nEspace / ⤒ pour sauter, ▼ pour accélérer.\nArrive en bas avant lui !'
      : 'Espace / ⤒ pour sauter les obstacles, ▼ pour accélérer.\nLes tremplins font faire des figures !'
    this.intro(`Ski : ${this.params.titre}`, rules, 0xd62828, () => {
      this.running = true
      this.speed = 380
      this.t0 = this.time.now
    })
  }

  private drawSlope() {
    const L = this.L
    const g = this.add.graphics().setDepth(10)
    const top: Phaser.Types.Math.Vector2Like[] = []
    for (let x = -800; x <= L + 2400; x += 30) top.push({ x, y: gy(x) })
    g.fillStyle(this.params.nuit ? 0xb8c6e0 : 0xe6f0fa, 1)
    g.fillPoints([...top, { x: L + 2400, y: gy(L + 2400) + 1400 }, { x: -800, y: gy(-800) + 1400 }], true)
    g.fillStyle(this.params.nuit ? 0xd6e0f2 : 0xffffff, 1)
    g.fillPoints([...top, ...top.slice().reverse().map((p) => ({ x: p.x, y: p.y + 26 }))], true)
    g.lineStyle(2, 0xd6e4f2, 1)
    g.strokePoints(top.map((p) => ({ x: p.x, y: p.y + 8 })), false)
    const r = new Phaser.Math.RandomDataGenerator(['ski' + this.params.diff])
    for (let x = -600; x < L + 2000; x += r.between(160, 420)) {
      this.add.image(x, gy(x) + 6, r.frac() < 0.5 ? 'sapinSnow' : 'sapinSmall').setOrigin(0.5, 1).setDepth(5).setScale(r.realInRange(0.6, 1.1)).setTint(this.params.nuit ? 0x8090b0 : 0xcfdbe8)
    }
    if (this.params.nuit) for (let x = 0; x < L; x += 600) this.add.image(x, gy(x) - 60, 'lantern').setDepth(6)
    this.add.image(L, gy(L) + 4, 'finish').setOrigin(0.5, 1).setDepth(8).setRotation(Math.atan(slopeAt(L)))
  }

  private placeStuff() {
    const L = this.L
    const add = (x: number, kind: Obs['kind'], key: string, w: number, h: number, scale = 1, air = 0) => {
      const img = this.add.image(x, gy(x) + 4 - air, key).setOrigin(0.5, 1).setDepth(kind === 'ramp' ? 11 : 15).setScale(scale)
      if (kind !== 'bonus') img.setRotation(Math.atan(slopeAt(x)) * (kind === 'ramp' ? 1 : 0.3))
      else this.tweens.add({ targets: img, y: img.y - 10, yoyo: true, repeat: -1, duration: 600 })
      this.objs.push({ x, w: w * scale, h: h * scale, img, kind, done: false, air })
      return img
    }
    const r = new Phaser.Math.RandomDataGenerator(['pistes' + this.params.diff])
    const kinds: [string, number, number, number][] = [
      ['sapinSmall', 50, 100, 0.85],
      ['rock', 60, 50, 0.8],
      ['snowman', 50, 100, 0.8],
      ['marmot', 40, 60, 1],
    ]
    let x = 1400
    let k = 0
    while (x < L - 800) {
      k++
      if (k % 7 === 0) {
        add(x, 'ramp', 'ramp', 120, 50, 0.9)
        for (let i = 0; i < 4; i++) add(x + 260 + i * 90, 'bonus', i % 2 ? 'cheese' : 'choco', 40, 30, 0.9, 210 + Math.sin(i) * 40)
        x += 900
        continue
      }
      const [key, w, h, s] = kinds[r.between(0, kinds.length - 1)]
      const o = add(x, 'obs', key, w, h, s)
      if (key === 'marmot') this.tweens.add({ targets: o.setFlipX(true), y: o.y - 24, yoyo: true, repeat: -1, duration: 300 })
      if (r.frac() < 0.5) add(x + r.between(150, 260), 'bonus', 'choco', 40, 30, 0.9, r.between(40, 160))
      x += r.between(560, 900) - Math.min(260, this.params.diff * 50)
    }
  }

  update(_t: number, dtMs: number) {
    const dt = Math.min(dtMs, 40) / 1000
    this.ctl.update()
    this.bg.update(this.cameras.main, dtMs)
    if (this.running && !this.finished) this.step(dt)
    this.drawProgress()
    this.updateCamera(0.12)
  }

  private step(dt: number) {
    if (this.crashed > 0) {
      this.crashed -= dt * 1000
      this.speed = Math.max(0, this.speed - 900 * dt)
      if (this.crashed <= 0) {
        this.th.setTexture(tex('thibaud', 'ski')).setRotation(0)
        this.speed = 260
      }
    } else {
      const target = (440 + Math.min(260, this.px / 70)) * (this.ctl.down ? 1.3 : 1)
      this.speed += (target - this.speed) * Math.min(1, dt * 1.5)
      if (this.ctl.jumpPressed && this.onGround) {
        this.vy = -820
        this.onGround = false
        Sfx.jump()
        this.th.setTexture(tex('thibaud', 'skiJump'))
      }
    }
    this.px += this.speed * dt
    const ground = gy(this.px)
    if (!this.onGround) {
      this.vy += 2300 * dt
      if (!this.ctl.jump && this.vy < -300 && !this.spinning) this.vy *= 0.9
      this.py += this.vy * dt
      if (this.py >= ground) {
        this.py = ground
        this.onGround = true
        this.vy = 0
        if (this.crashed <= 0) this.th.setTexture(tex('thibaud', 'ski'))
        if (this.spinning) {
          this.spinning = false
          this.tweens.killTweensOf(this.th)
          this.tricks++
          floatText(this, this.px, this.py - 160, Phaser.Utils.Array.GetRandom(['Saut du chalet !', 'Vrille du charpentier !', 'Salto helvétique !']), C.goldS, 26)
        }
        this.puff.explode(10, this.px, this.py)
      }
    } else {
      this.py = ground
      if (Math.random() < 0.3) this.puff.explode(1, this.px - 30, this.py)
    }
    if (this.onGround && this.crashed <= 0) this.th.setRotation(Math.atan(slopeAt(this.px)) * 0.9)
    this.th.setPosition(this.px, this.py)

    for (const o of this.objs) {
      if (o.done) continue
      const dx = o.x - this.px
      if (dx < -o.w) {
        o.done = true
        continue
      }
      if (dx > 200) continue
      const clearance = gy(o.x) - this.py
      if (o.kind === 'ramp' && this.onGround && Math.abs(dx) < 40 && this.crashed <= 0) {
        o.done = true
        this.vy = -1250
        this.onGround = false
        this.spinning = true
        Sfx.swoosh()
        this.th.setTexture(tex('thibaud', 'skiJump'))
        this.tweens.add({ targets: this.th, rotation: this.th.rotation - Math.PI * 2, duration: 900 })
      } else if (o.kind === 'obs' && Math.abs(dx) < o.w / 2 + 14 && clearance < o.h * 0.7 && this.crashed <= 0) {
        o.done = true
        this.crash(o)
      } else if (o.kind === 'bonus' && Math.abs(dx) < 50 && Math.abs(gy(o.x) - o.air - 20 - (this.py - 70)) < 80) {
        o.done = true
        Sfx.pickup()
        this.bonus++
        this.tweens.killTweensOf(o.img)
        this.tweens.add({ targets: o.img, y: o.img.y - 60, alpha: 0, scale: 1.4, duration: 300 })
      }
    }

    // Marion suit la trace
    this.trail.push({ x: this.px, y: this.py, r: this.th.rotation, tex: this.th.texture.key })
    if (this.trail.length > 300) this.trail.shift()
    const t = this.trail[Math.max(0, this.trail.length - 16)]
    const mx = t.x - 110
    this.ma.setPosition(mx, gy(mx) - (gy(t.x) - t.y))
    this.ma.setRotation(t.tex.includes('hurt') ? 0 : t.r)
    this.ma.setTexture(tex('marion', t.tex.includes('Jump') ? 'skiJump' : 'ski'))
    if (this.crashed > 0 && this.ma.x > this.px - 160) this.ma.x = this.px - 160

    // Ueli
    if (this.ueli) {
      const uSpeed = 430 + this.params.diff * 30
      if (this.uCrash > 0) {
        this.uCrash -= dt * 1000
        if (this.uCrash <= 0) this.ueli.setTexture('ueli_ski').setAngle(0)
      } else {
        this.ux += uSpeed * dt
        if (Math.random() < 0.0016 * (6 - this.params.diff)) {
          this.uCrash = 1400
          this.ueli.setTexture('ueli_hurt')
          this.tweens.add({ targets: this.ueli, angle: 720, duration: 700 })
          say(this, this.ueli, Phaser.Utils.Array.GetRandom(['C’était voulu !', 'Je teste la neige !', 'Figure olympique !']), 1400)
        }
      }
      this.ueli.setPosition(this.ux, gy(this.ux))
      if (this.uCrash <= 0) this.ueli.setRotation(Math.atan(slopeAt(this.ux)) * 0.9)
    }

    if (Math.random() < 0.003 && this.crashed <= 0) say(this, this.ma, Phaser.Utils.Array.GetRandom(['À gauche ! Non, l’autre gauche !', 'Moins vite !', 'PLUS vite, alors !', 'Tu as vu le paysage ?', 'Regarde devant toi !']), 1500)
    const secs = (this.time.now - this.t0) / 1000
    this.timeT.setText(`${secs.toFixed(1)} s`)
    if (this.px > this.L + 150) this.end(secs)
  }

  private crash(o: Obs) {
    this.crashed = 1500
    this.falls++
    Save.get().stats.falls++
    Save.changed()
    Sfx.splat()
    this.cameras.main.shake(220, 0.01)
    this.th.setTexture(tex('thibaud', 'hurt'))
    this.tweens.add({ targets: this.th, rotation: this.th.rotation + Math.PI * 4, duration: 800, ease: 'Cubic.easeOut' })
    this.tweens.add({ targets: o.img, angle: 80, alpha: 0.5, duration: 400 })
    this.puff.explode(30, this.px, this.py - 40)
    floatText(this, this.px, this.py - 170, Phaser.Utils.Array.GetRandom(['GAMELLE !', 'Les fixations de 1974 !', 'C’est la neige qui est mal posée !', 'Totalement volontaire.']), '#ffffff', 34)
    this.time.delayedCall(500, () => say(this, this.ma, Phaser.Utils.Array.GetRandom(['Ça va ? Rien de cassé ? À part ta dignité ?', 'Je note : 0/20 en réception.', 'On se relève et on ne pleure pas.']), 1800))
  }

  private end(secs: number) {
    this.finished = true
    this.th.setRotation(0).setTexture(tex('thibaud', 'cheer0'))
    this.ma.setRotation(0).setTexture(tex('marion', 'cheer0'))
    const won = !this.ueli || this.ux < this.L
    const score = Math.max(0, Math.round(this.bonus * 10 + this.tricks * 30 - this.falls * 15 + (won ? 100 : 0) + Math.max(0, 120 - secs) * 2))
    const stars = !won ? 1 : this.falls === 0 ? 3 : this.falls <= 2 ? 2 : 1
    const st = Save.get().stats
    if (!st.skiBest || secs < st.skiBest) st.skiBest = Math.round(secs * 10) / 10
    Save.changed()
    const com = this.ueli
      ? won
        ? `Victoire en ${secs.toFixed(1)} s ! Ueli dit que sa neige était « plus lente ».`
        : 'Ueli gagne… et le fera savoir à tout le village.'
      : `${secs.toFixed(1)} s, ${this.falls} gamelle${this.falls > 1 ? 's' : ''}, ${this.bonus} bonus.`
    this.time.delayedCall(800, () => this.finish(score, stars, com, { falls: this.falls, won: won ? 1 : 0, secs }))
  }

  private updateCamera(lerp: number) {
    const cam = this.cameras.main
    cam.scrollX += (this.px - 420 - cam.scrollX) * (lerp >= 1 ? 1 : 0.5)
    cam.scrollY += (this.py - 420 - cam.scrollY) * lerp
  }

  private drawProgress() {
    const g = this.progress
    g.clear()
    const x0 = W / 2 - 200
    g.fillStyle(C.ink, 0.6)
    g.fillRoundedRect(x0, 30, 400, 14, 7)
    const f = Phaser.Math.Clamp(this.px / this.L, 0, 1)
    g.fillStyle(C.red, 1)
    g.fillRoundedRect(x0, 30, Math.max(14, 400 * f), 14, 7)
    g.fillStyle(0xffffff, 1)
    g.fillCircle(x0 + 400 * f, 37, 10)
    if (this.ueli) {
      g.fillStyle(0xf4a261, 1)
      g.fillCircle(x0 + 400 * Phaser.Math.Clamp(this.ux / this.L, 0, 1), 37, 8)
    }
  }
}

void H
