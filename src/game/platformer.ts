import Phaser from 'phaser'
import { C, H, type Who } from './constants'
import { Controls, Dialogue, Hud, parallax, pauseMenu, say, txt, unlockAchievement, type Theme } from './ui'
import { Sfx } from './audio'
import { anim, tex } from './look'

type Body = Phaser.Physics.Arcade.Body
export type Hero = Phaser.Physics.Arcade.Sprite & { who: Who }

export interface Interaction {
  x: number
  y: number
  range: number
  enabled: boolean
  who?: Who // personnage requis
  use: () => Promise<void> | void
}

/**
 * Base de toutes les zones : deux héros, l'un mène et l'autre suit.
 * Le bouton ⇄ (Tab) échange le meneur : certaines actions demandent Thibaud, d'autres Marion.
 */
export abstract class PlatformerScene extends Phaser.Scene {
  controls!: Controls
  hud!: Hud
  dlg!: Dialogue
  bg!: ReturnType<typeof parallax>
  solids!: Phaser.Physics.Arcade.StaticGroup
  ledges!: Phaser.Physics.Arcade.StaticGroup
  th!: Hero
  ma!: Hero
  lead!: Hero
  busy = false
  worldW = 3000
  speed = 300
  jumpV = 720
  interactions: Interaction[] = []
  checkpoints: number[] = [120]
  respawnX = 120
  invuln = 0
  slow = 1
  paused = false
  private trail: { x: number; y: number; flip: boolean; air: boolean }[] = []
  private prompt!: Phaser.GameObjects.Container
  private lastGround = 0
  private frozenAt = 0

  get follower() {
    return this.lead === this.th ? this.ma : this.th
  }

  setupWorld(title: string, theme: Theme, worldW: number) {
    this.worldW = worldW
    this.busy = false
    this.interactions = []
    this.trail = []
    this.checkpoints = [120]
    this.respawnX = 120
    this.invuln = 0
    this.slow = 1
    this.paused = false
    this.cameras.main.fadeIn(400, 15, 29, 51)
    this.physics.world.resume()
    this.physics.world.setBounds(0, -600, worldW, H + 1000)
    this.cameras.main.setBounds(0, -200, worldW, H + 200)
    this.bg = parallax(this, theme)
    this.solids = this.physics.add.staticGroup()
    this.ledges = this.physics.add.staticGroup()
    this.dlg = new Dialogue(this)
    this.hud = new Hud(this, title, () => {
      if (this.busy || this.dlg.active || this.paused) return
      this.paused = true
      pauseMenu(this, () => (this.paused = false))
    })
    this.controls = new Controls(this, { action: true, switch: true })
    const p = this.add.container(0, 0).setDepth(900).setVisible(false)
    p.add(this.add.image(0, 0, 'prompt'))
    p.add(txt(this, 0, 0, 'E', 30, C.goldS, { fontStyle: '700' }).setOrigin(0.5))
    this.tweens.add({ targets: p, scale: 1.12, yoyo: true, repeat: -1, duration: 400 })
    this.prompt = p
  }

  makeHeroes(x: number, y: number) {
    const mk = (who: Who, xx: number) => {
      const s = this.physics.add.sprite(xx, y, tex(who, 'idle0')) as Hero
      s.who = who
      s.setScale(who === 'thibaud' ? 1 : 0.92)
      const b = s.body as Body
      b.setSize(40, 112).setOffset(38, 22)
      s.setCollideWorldBounds(true)
      s.play(anim(who, 'idle'))
      this.physics.add.collider(s, this.solids)
      this.physics.add.collider(s, this.ledges)
      return s
    }
    this.ma = mk('marion', x - 60)
    this.th = mk('thibaud', x)
    this.setLead(this.th)
  }

  private setLead(h: Hero) {
    this.lead = h
    const f = this.follower
    ;(h.body as Body).enable = true
    ;(h.body as Body).reset(h.x, h.y - 8)
    ;(f.body as Body).enable = false
    h.setDepth(20)
    f.setDepth(19)
    this.trail = []
    this.cameras.main.startFollow(h, true, 0.12, 0.12, 0, 120)
    this.cameras.main.setDeadzone(80, 300)
  }

  /** sol plein entre x1 et x2 */
  ground(x1: number, x2: number, texKey = 'ground_grass', top = 600, tint?: number) {
    const deep: Record<string, number> = { ground_grass: 0x8a5a3b, ground_snow: 0x6f757d, ground_wood: 0x8e5a2f }
    const r = this.add.rectangle(x1, top + 150, x2 - x1, H + 400, deep[texKey] ?? 0x666666).setOrigin(0, 0).setDepth(10)
    const t = this.add.tileSprite(x1, top, x2 - x1, 160, texKey).setOrigin(0, 0).setDepth(10)
    if (tint !== undefined) {
      t.setTint(tint)
      r.setFillStyle(Phaser.Display.Color.ValueToColor(tint).darken(40).color)
    }
    const body = this.add.rectangle(x1, top, x2 - x1, H - top + 400, 0, 0).setOrigin(0, 0)
    this.physics.add.existing(body, true)
    this.solids.add(body)
    return body
  }

  /** plateforme traversable par dessous */
  ledge(x: number, y: number, w: number, texKey = 'ledge') {
    const ts = this.add.tileSprite(x, y, w, 28, texKey).setOrigin(0, 0).setDepth(10)
    this.physics.add.existing(ts, true)
    const b = ts.body as Phaser.Physics.Arcade.StaticBody
    b.checkCollision.down = false
    b.checkCollision.left = false
    b.checkCollision.right = false
    this.ledges.add(ts)
    return ts
  }

  /** mur invisible (retiré quand l'obstacle est résolu) */
  wall(x: number, h = 1200) {
    const r = this.add.rectangle(x, 600 - h / 2, 24, h, 0xff0000, 0)
    this.physics.add.existing(r, true)
    this.solids.add(r)
    return r
  }

  pickup(x: number, y: number, texKey: string, onGet: () => void, scale = 1) {
    const e = this.physics.add.image(x, y, texKey).setDepth(15).setScale(scale)
    ;(e.body as Body).setAllowGravity(false)
    this.tweens.add({ targets: e, y: y - 6, yoyo: true, repeat: -1, duration: 700, ease: 'Sine.easeInOut' })
    let taken = false
    const take = () => {
      if (taken) return
      taken = true
      c1.destroy()
      c2.destroy()
      e.destroy()
      Sfx.pickup()
      onGet()
    }
    const c1 = this.physics.add.overlap(this.th, e, take)
    const c2 = this.physics.add.overlap(this.ma, e, take)
    return e
  }

  async respawn() {
    if (this.busy) return
    this.busy = true
    Sfx.wrong()
    const cam = this.cameras.main
    cam.fadeOut(250, 15, 29, 51)
    await this.wait(300)
    for (const h of [this.th, this.ma]) {
      h.setPosition(this.respawnX - (h === this.lead ? 0 : 60), 450)
      h.setVelocity(0, 0)
    }
    this.trail = []
    cam.fadeIn(250, 15, 29, 51)
    this.busy = false
    say(this, this.follower, Phaser.Utils.Array.GetRandom(['On reprend calmement.', 'On a dit : on regarde où on met les pieds.', 'Et on recommence, sans paniquer.', 'Personne n’a rien vu.']), 1800)
  }

  switchHero() {
    const b = this.lead.body as Body
    if (!(b.blocked.down || b.touching.down)) return
    this.lead.setVelocity(0, 0)
    const nu = this.follower
    nu.setPosition(nu.x, Math.min(nu.y, this.lead.y))
    this.setLead(nu)
    Sfx.click()
    const mark = this.add.image(nu.x, nu.y - 100, 'spark').setScale(2).setDepth(900)
    this.tweens.add({ targets: mark, y: mark.y - 40, alpha: 0, duration: 600, onComplete: () => mark.destroy() })
    say(this, nu, nu.who === 'thibaud' ? 'Je passe devant.' : 'Suis-moi, c’est par là.', 1000)
  }

  protected heroUpdate(dt: number) {
    this.controls.update()
    this.bg.update(this.cameras.main, dt)
    if (this.invuln > 0) this.invuln -= dt
    const p = this.lead
    const b = p.body as Body
    const frozen = this.busy || this.dlg.active || this.paused
    if (frozen) this.frozenAt = this.time.now
    const settling = this.time.now - this.frozenAt < 250
    if (settling) {
      this.controls.actionPressed = false
      this.controls.jumpPressed = false
      this.controls.switchPressed = false
    }
    if (!frozen && this.controls.switchPressed) this.switchHero()

    if (b.blocked.down || b.touching.down) this.lastGround = this.time.now
    if (frozen) {
      p.setVelocityX(0)
    } else {
      let vx = 0
      if (this.controls.left) vx -= this.speed * this.slow
      if (this.controls.right) vx += this.speed * this.slow
      p.setVelocityX(vx)
      if (vx !== 0) p.setFlipX(vx < 0)
      if (this.controls.jumpPressed && this.time.now - this.lastGround < 130) {
        p.setVelocityY(-this.jumpV * (this.slow < 1 ? 0.85 : 1))
        this.lastGround = 0
        Sfx.jump()
      }
      if (!this.controls.jump && b.velocity.y < -200) b.velocity.y *= 0.85
    }
    this.animate(p)

    // le suiveur marche dans les pas du meneur
    const f = this.follower
    const onGround = b.blocked.down || b.touching.down
    const last = this.trail[this.trail.length - 1]
    const moved = !last || Math.abs(last.x - p.x) + Math.abs(last.y - p.y) > 1.5
    if (moved && !frozen) {
      this.trail.push({ x: p.x, y: p.y, flip: p.flipX, air: !onGround })
      if (this.trail.length > 200) this.trail.shift()
    }
    const lag = 22
    const t = this.trail.length > lag ? this.trail[this.trail.length - lag] : null
    if (!f.getData('pose')) {
      if (t && moved && !frozen) {
        f.setPosition(t.x - (t.flip ? -1 : 1) * 10, t.y + (f === this.ma ? 5 : -5))
        f.setFlipX(t.flip)
        if (t.air) {
          f.stop()
          f.setTexture(tex(f.who, 'jump'))
        } else f.play(anim(f.who, 'walk'), true)
      } else {
        if (!t && !frozen) f.setPosition(p.x - (p.flipX ? -1 : 1) * 55, p.y + (f === this.ma ? 5 : -5))
        f.play(anim(f.who, 'idle'), true)
      }
    }

    if (p.y > H + 150) void this.respawn()
    for (const cx of this.checkpoints) if (p.x > cx && cx > this.respawnX) this.respawnX = cx

    // interactions
    let best: Interaction | null = null
    let bd = 1e9
    for (const it of this.interactions) {
      if (!it.enabled) continue
      const d = Math.abs(it.x - p.x) + Math.abs(it.y - p.y) * 0.5
      if (d < it.range && d < bd) {
        best = it
        bd = d
      }
    }
    if (best && !frozen) {
      this.prompt.setVisible(true).setPosition(best.x, best.y - 130)
      this.controls.highlightAction(true)
      if (this.controls.actionPressed && best.who && best.who !== p.who) {
        say(this, p, best.who === 'thibaud' ? 'Ça, c’est un travail de charpentier. Passe la main à Thibaud (⇄).' : 'Ça, c’est un travail pour Marion. Passe-lui la main (⇄).', 2200)
        Sfx.wrong()
      } else if (this.controls.actionPressed) {
        const it = best
        this.prompt.setVisible(false)
        void (async () => {
          this.busy = true
          try {
            await it.use()
          } finally {
            this.busy = false
          }
        })()
      }
    } else {
      this.prompt.setVisible(false)
      this.controls.highlightAction(false)
    }
  }

  private animate(h: Hero) {
    if (h.getData('pose')) return
    const b = h.body as Body
    const onGround = b.blocked.down || b.touching.down
    if (!onGround) {
      h.stop()
      h.setTexture(tex(h.who, 'jump'))
    } else if (Math.abs(b.velocity.x) > 10) h.play(anim(h.who, 'walk'), true)
    else h.play(anim(h.who, 'idle'), true)
  }

  wait(ms: number) {
    return new Promise<void>((r) => this.time.delayedCall(ms, r))
  }

  walkTo(h: Hero, x: number, ms = 800) {
    return new Promise<void>((r) => {
      h.setFlipX(x < h.x)
      h.setData('pose', true)
      h.play(anim(h.who, 'walk'), true)
      this.tweens.add({
        targets: h,
        x,
        duration: ms,
        onComplete: () => {
          h.setData('pose', false)
          h.play(anim(h.who, 'idle'))
          r()
        },
      })
    })
  }

  /** pose fixe (null pour revenir à la normale) ; accepte aussi une animation (cheer, hammer…) */
  pose(h: Hero, p: string | null, isAnim = false) {
    if (!p) {
      h.setData('pose', false)
      h.play(anim(h.who, 'idle'))
      return
    }
    h.setData('pose', true)
    if (isAnim) h.play(anim(h.who, p))
    else {
      h.stop()
      h.setTexture(tex(h.who, p))
    }
  }

  unlock(id: string) {
    unlockAchievement(this, id)
  }
}
