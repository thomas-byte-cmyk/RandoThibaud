import Phaser from 'phaser'
import { C, FONT, H, W } from './constants'
import { Save } from './save'
import { ACHIEVEMENTS } from './story/achievements'
import { Sfx } from './audio'
import { NPCS } from './art/npcs'
import { tex } from './look'

export function txt(scene: Phaser.Scene, x: number, y: number, s: string, size = 28, color: string = C.inkS, opts: Phaser.Types.GameObjects.Text.TextStyle = {}) {
  return scene.add.text(x, y, s, { fontFamily: FONT, fontSize: `${size}px`, color, fontStyle: '600', ...opts })
}

export type Theme = 'day' | 'snow' | 'sunset' | 'dawn' | 'forest' | 'lake' | 'high' | 'night' | 'village'

/** Ciel + montagnes en parallaxe ; appeler update() à chaque frame */
export function parallax(scene: Phaser.Scene, theme: Theme = 'day') {
  const skyKey = { day: 'sky_day', snow: 'sky_snow', sunset: 'sky_sunset', dawn: 'sky_dawn', forest: 'sky_forest', lake: 'sky_lake', high: 'sky_snow', night: 'sky_night', village: 'sky_day' }[theme]
  const sky = scene.add.image(0, 0, skyKey).setOrigin(0).setDisplaySize(W, H).setScrollFactor(0).setDepth(-100)
  if (theme === 'night') scene.add.image(0, 0, 'stars').setOrigin(0).setScrollFactor(0).setDepth(-99)
  const sun = theme === 'sunset' ? '_sunset' : ''
  const clouds: Phaser.GameObjects.Image[] = []
  if (theme !== 'night')
    for (let i = 0; i < 4; i++) {
      clouds.push(
        scene.add.image(i * 380 + 80, 60 + (i % 2) * 70, 'cloud').setScrollFactor(0).setDepth(-95).setAlpha(theme === 'sunset' ? 0.6 : 0.9).setScale(0.7 + (i % 3) * 0.2),
      )
    }
  const far = scene.add.tileSprite(0, 0, W, H, `mtn_far${sun}`).setOrigin(0).setScrollFactor(0).setDepth(-90)
  const mid = scene.add.tileSprite(0, 40, W, H, `mtn_mid${sun}`).setOrigin(0).setScrollFactor(0).setDepth(-80)
  const layers: [Phaser.GameObjects.TileSprite, number][] = [
    [far, 0.08],
    [mid, 0.18],
  ]
  const add = (key: string, y: number, f: number, depth: number) => {
    const t = scene.add.tileSprite(0, y, W, H, key).setOrigin(0).setScrollFactor(0).setDepth(depth)
    layers.push([t, f])
    return t
  }
  if (theme === 'lake') {
    add('lake_band', 0, 0.25, -75)
    add('hills', 120, 0.35, -70)
  } else if (theme === 'forest') {
    add('hills_forest', 0, 0.3, -72)
  } else if (theme === 'high') {
    add('hills_rock', 0, 0.3, -72)
  } else if (theme === 'village') {
    add('hills', 0, 0.3, -72)
    add('village_back', 40, 0.45, -68)
  } else {
    add(theme === 'snow' || theme === 'sunset' || theme === 'night' ? 'hills_snow' : 'hills', 60, 0.35, -70)
  }
  if (theme === 'night') layers.forEach(([t]) => t.setTint(0x4a5a8a))
  if (theme === 'sunset') layers.forEach(([t]) => t.setTint(0xffd2c0))
  return {
    sky,
    update(cam: Phaser.Cameras.Scene2D.Camera, dt: number) {
      for (const [t, f] of layers) t.tilePositionX = cam.scrollX * f
      for (const c of clouds) {
        c.x -= dt * 0.006
        if (c.x < -200) c.x += W + 400
      }
    },
  }
}

/**
 * Fixe un objet ET tout ce qu'il contient à l'écran. Sans ça, quand la caméra a défilé,
 * Phaser cherche les boutons d'un conteneur au mauvais endroit et le toucher ne marche plus.
 */
export function pinToScreen(o: Phaser.GameObjects.GameObject) {
  ;(o as Phaser.GameObjects.GameObject & { setScrollFactor?: (n: number) => unknown }).setScrollFactor?.(0)
  const list = (o as unknown as { list?: Phaser.GameObjects.GameObject[] }).list
  if (Array.isArray(list)) list.forEach(pinToScreen)
}

export function button(scene: Phaser.Scene, x: number, y: number, label: string, cb: () => void, opts: { w?: number; h?: number; color?: number; size?: number; textColor?: string } = {}) {
  const w = opts.w ?? 300
  const h = opts.h ?? 70
  const color = opts.color ?? C.red
  const cont = scene.add.container(x, y)
  const shadow = scene.add.graphics()
  shadow.fillStyle(0x000000, 0.25)
  shadow.fillRoundedRect(-w / 2 + 4, -h / 2 + 6, w, h, 18)
  const bg = scene.add.graphics()
  const draw = (c: number) => {
    bg.clear()
    bg.fillStyle(c, 1)
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 18)
    bg.lineStyle(4, 0xffffff, 0.9)
    bg.strokeRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, 14)
  }
  draw(color)
  const t = txt(scene, 0, 0, label, opts.size ?? 30, opts.textColor ?? '#ffffff').setOrigin(0.5)
  cont.add([shadow, bg, t])
  cont.setSize(w, h)
  // un bouton fixé à l'écran fixe aussi son fond et son texte (sinon le toucher est décalé quand la caméra défile)
  const baseSF = cont.setScrollFactor.bind(cont)
  cont.setScrollFactor = (x: number, y?: number) => {
    baseSF(x, y)
    cont.list.forEach((c) => (c as Phaser.GameObjects.Graphics).setScrollFactor(x, y))
    return cont
  }
  cont.setInteractive({ useHandCursor: true })
  cont.on('pointerover', () => draw(Phaser.Display.Color.ValueToColor(color).lighten(10).color))
  cont.on('pointerout', () => {
    draw(color)
    cont.setScale(1)
  })
  cont.on('pointerdown', () => cont.setScale(0.95))
  cont.on('pointerup', () => {
    cont.setScale(1)
    Sfx.click()
    cb()
  })
  return Object.assign(cont, { label: t })
}

export function panel(scene: Phaser.Scene, x: number, y: number, w: number, h: number, color: number = C.cream, alpha = 0.97) {
  const g = scene.add.graphics()
  g.fillStyle(0x000000, 0.25)
  g.fillRoundedRect(x + 5, y + 7, w, h, 22)
  g.fillStyle(color, alpha)
  g.fillRoundedRect(x, y, w, h, 22)
  g.lineStyle(5, C.ink, 1)
  g.strokeRoundedRect(x, y, w, h, 22)
  return g
}

export function floatText(scene: Phaser.Scene, x: number, y: number, s: string, color = '#ffffff', size = 30) {
  const t = txt(scene, x, y, s, size, color, { stroke: '#1d2a3a', strokeThickness: 6 }).setOrigin(0.5).setDepth(500)
  scene.tweens.add({ targets: t, y: y - 70, alpha: 0, duration: 1100, ease: 'Cubic.easeOut', onComplete: () => t.destroy() })
  return t
}

/** petite bulle au-dessus d'un personnage */
export function say(scene: Phaser.Scene, target: Phaser.GameObjects.Components.Transform & Phaser.GameObjects.GameObject, s: string, ms = 2200) {
  const t = txt(scene, 0, 0, s, 20, C.inkS, { wordWrap: { width: 260 }, align: 'center' }).setOrigin(0.5)
  const pad = 12
  const w = t.width + pad * 2
  const h = t.height + pad * 2
  const g = scene.add.graphics()
  g.fillStyle(0xffffff, 1)
  g.lineStyle(3, C.ink, 1)
  g.fillRoundedRect(-w / 2, -h, w, h, 12)
  g.strokeRoundedRect(-w / 2, -h, w, h, 12)
  g.fillTriangle(-8, -2, 8, -2, 0, 12)
  g.lineBetween(-8, 0, 0, 12)
  g.lineBetween(8, 0, 0, 12)
  t.setPosition(0, -h / 2)
  const c = scene.add.container(target.x, target.y - 140, [g, t]).setDepth(400)
  c.setScale(0)
  scene.tweens.add({ targets: c, scale: 1, duration: 180, ease: 'Back.easeOut' })
  const follow = () => c.setPosition(target.x, target.y - 140)
  scene.events.on('postupdate', follow)
  scene.time.delayedCall(ms, () => {
    scene.events.off('postupdate', follow)
    scene.tweens.add({ targets: c, alpha: 0, duration: 200, onComplete: () => c.destroy() })
  })
  return c
}

export function unlockAchievement(scene: Phaser.Scene, id: string) {
  if (!Save.unlock(id)) return
  const a = ACHIEVEMENTS.find((x) => x.id === id)
  if (!a) return
  Sfx.success()
  const c = scene.add.container(W / 2, -80).setScrollFactor(0).setDepth(2000)
  const g = scene.add.graphics()
  g.fillStyle(C.ink, 0.95)
  g.fillRoundedRect(-300, -40, 600, 80, 20)
  g.lineStyle(4, C.gold, 1)
  g.strokeRoundedRect(-300, -40, 600, 80, 20)
  const medal = scene.add.graphics()
  medal.fillStyle(C.gold, 1)
  medal.fillCircle(-250, 0, 26)
  medal.fillStyle(0xffffff, 1)
  medal.fillRect(-254, -14, 8, 28)
  medal.fillRect(-264, -4, 28, 8)
  const t1 = txt(scene, -210, -26, 'Succès débloqué !', 20, C.goldS)
  const t2 = txt(scene, -210, -2, a.titre, 26, '#ffffff')
  c.add([g, medal, t1, t2])
  scene.tweens.add({ targets: c, y: 70, duration: 450, ease: 'Back.easeOut', hold: 2600, yoyo: true, onComplete: () => c.destroy() })
}

// ------------------------------------------------------------------
//  Dialogues
// ------------------------------------------------------------------
export type Speaker = 'thibaud' | 'marion' | 'bouquetin' | 'marmotte' | 'kevin' | 'narration' | 'rosa' | keyof typeof NPCS
function speaker(who: Speaker): { nom: string; color: number; tex?: string; kind: 'char' | 'npc' | 'animal' | 'none' } {
  if (who === 'thibaud') return { nom: 'Thibaud', color: 0xc8382c, tex: tex('thibaud', 'talk'), kind: 'char' }
  if (who === 'marion') return { nom: 'Marion', color: 0x2a9d8f, tex: tex('marion', 'talk'), kind: 'char' }
  if (who === 'bouquetin') return { nom: 'Monsieur Bernard, bouquetin', color: 0x8b7355, tex: 'ibex', kind: 'animal' }
  if (who === 'marmotte') return { nom: 'Une marmotte', color: 0x9a6b43, tex: 'marmot', kind: 'animal' }
  if (who === 'kevin') return { nom: 'Kevin, marmotte', color: 0xd62828, tex: 'kevin', kind: 'animal' }
  if (who === 'rosa') return { nom: 'Lettre de Rosa', color: 0x8e5a2f, tex: 'photo_ra', kind: 'animal' }
  if (who === 'narration') return { nom: '', color: C.ink, kind: 'none' }
  const n = NPCS[who]
  return { nom: n.nom, color: n.color, tex: `npc_${who}_talk`, kind: 'npc' }
}

export interface Line {
  who: Speaker
  text: string
}

export class Dialogue {
  scene: Phaser.Scene
  active = false
  private root?: Phaser.GameObjects.Container
  constructor(scene: Phaser.Scene) {
    this.scene = scene
  }

  private build(line: Line) {
    this.root?.destroy()
    const s = this.scene
    const sp = speaker(line.who)
    const y0 = H - 210
    const root = s.add.container(0, 0).setScrollFactor(0).setDepth(1500)
    const narr = line.who === 'narration'
    const bg = panel(s, 40, y0, W - 80, 180, narr ? 0x1d2a3a : C.cream)
    root.add(bg)
    let tx = 80
    if (!narr) {
      const pg = s.add.graphics()
      pg.fillStyle(sp.color, 1)
      pg.fillCircle(130, y0 + 90, 70)
      pg.lineStyle(6, C.ink, 1)
      pg.strokeCircle(130, y0 + 90, 70)
      root.add(pg)
      if (sp.tex) {
        const img = s.add.image(130, y0 + 90, sp.tex)
        if (sp.kind === 'char') img.setScale(2.1).setOrigin(0.53, 0.3)
        else if (sp.kind === 'npc') img.setScale(1.25).setOrigin(0.5, 0.2)
        else if (line.who === 'bouquetin') img.setScale(1.4).setOrigin(0.8, 0.4)
        else if (line.who === 'rosa') img.setScale(0.85)
        else img.setScale(1.8).setOrigin(0.55, 0.4)
        const mask = s.make.graphics({}, false).setScrollFactor(0)
        mask.fillCircle(130, y0 + 90, 66)
        img.setMask(mask.createGeometryMask())
        root.add(img)
      }
      tx = 230
      const tag = txt(s, tx, y0 + 16, sp.nom, 26, Phaser.Display.Color.IntegerToColor(sp.color).rgba)
      root.add(tag)
    }
    const body = txt(s, tx, y0 + (narr ? 30 : 54), '', 26, narr ? C.creamS : C.inkS, {
      wordWrap: { width: W - 80 - (tx - 40) - 50 },
      lineSpacing: 6,
      fontStyle: narr ? 'italic 500' : '500',
    })
    root.add(body)
    const hint = txt(s, W - 70, H - 46, '▼', 24, narr ? C.creamS : C.inkS).setOrigin(1, 1)
    const bounce = s.tweens.add({ targets: hint, y: H - 40, yoyo: true, repeat: -1, duration: 400 })
    hint.once('destroy', () => bounce.remove())
    root.add(hint)
    this.root = root
    return { body, hint }
  }

  /** Affiche une suite de répliques ; se résout quand tout est lu */
  private chain: Promise<unknown> = Promise.resolve()
  play(lines: Line[]): Promise<void> {
    const run = async () => {
      this.active = true
      for (const l of lines) await this.one(l)
      this.root?.destroy()
      this.root = undefined
      this.active = false
    }
    const p = this.chain.then(run)
    this.chain = p.catch(() => undefined)
    return p
  }

  private one(line: Line) {
    return new Promise<void>((resolve) => {
      const s = this.scene
      const { body, hint } = this.build(line)
      hint.setVisible(false)
      let i = 0
      let done = false
      const full = line.text
      const timer = s.time.addEvent({
        delay: 18,
        loop: true,
        callback: () => {
          if (!body.active) {
            timer.remove()
            return
          }
          i += 1
          body.setText(full.slice(0, i))
          if (i % 3 === 0) Sfx.blip()
          if (i >= full.length) finish()
        },
      })
      const finish = () => {
        timer.remove()
        body.setText(full)
        done = true
        hint.setVisible(true)
      }
      const advance = () => {
        if (!done) return finish()
        cleanup()
        resolve()
      }
      const zone = s.add.zone(0, 0, W, H).setOrigin(0).setScrollFactor(0).setDepth(1499).setInteractive()
      zone.on('pointerdown', advance)
      const kb = s.input.keyboard
      const onKey = (e: KeyboardEvent) => {
        if (['Space', 'Enter', 'KeyE', 'ArrowUp'].includes(e.code)) advance()
      }
      kb?.on('keydown', onKey)
      const cleanup = () => {
        zone.destroy()
        kb?.off('keydown', onKey)
      }
      if ((window as unknown as { __autotest?: boolean }).__autotest)
        s.time.delayedCall(30, () => {
          timer.remove()
          cleanup()
          resolve()
        })
    })
  }

  /** Choix : renvoie l'indice choisi */
  choose(who: Speaker, question: string, options: string[]): Promise<number> {
    const p = this.chain.then(() => this.chooseNow(who, question, options))
    this.chain = p.catch(() => undefined)
    return p
  }

  private chooseNow(who: Speaker, question: string, options: string[]) {
    return new Promise<number>((resolve) => {
      this.active = true
      const s = this.scene
      const { body, hint } = this.build({ who, text: question })
      body.setText(question)
      hint.setVisible(false)
      const items: Phaser.GameObjects.Container[] = []
      const bh = 64
      const startY = H - 230 - options.length * (bh + 12)
      options.forEach((o, k) => {
        const b = button(
          s,
          W / 2,
          startY + k * (bh + 12) + bh / 2,
          o,
          () => {
            items.forEach((it) => it.destroy())
            kb?.off('keydown', onKey)
            this.root?.destroy()
            this.root = undefined
            this.active = false
            resolve(k)
          },
          { w: 900, h: bh, size: 24, color: [0x2a9d8f, 0xc8382c, 0x3d5a80, 0x8e5a2f][k % 4] },
        )
        b.setScrollFactor(0).setDepth(1600)
        items.push(b)
      })
      const kb = s.input.keyboard
      const onKey = (e: KeyboardEvent) => {
        const n = parseInt(e.key, 10)
        if (n >= 1 && n <= options.length) items[n - 1].emit('pointerup')
      }
      kb?.on('keydown', onKey)
      options.forEach((_, k) => {
        const t = items[k] as Phaser.GameObjects.Container & { label: Phaser.GameObjects.Text }
        t.label.setText(`${k + 1}. ${options[k]}`)
      })
    })
  }
}

// ------------------------------------------------------------------
//  Contrôles clavier + tactile
// ------------------------------------------------------------------
export class Controls {
  left = false
  right = false
  up = false
  down = false
  jump = false // appui en cours
  jumpPressed = false // front montant
  actionPressed = false
  switchPressed = false
  private keys: Record<string, Phaser.Input.Keyboard.Key> = {}
  private touch = { left: false, right: false, up: false, down: false, jump: false }
  private touchJumpEdge = false
  private touchActionEdge = false
  private touchSwitchEdge = false
  private actionBtn?: Phaser.GameObjects.Container

  constructor(scene: Phaser.Scene, opts: { action?: boolean; switch?: boolean; vertical?: boolean; jump?: boolean } = {}) {
    const kb = scene.input.keyboard
    if (kb) {
      this.keys = kb.addKeys('LEFT,RIGHT,UP,DOWN,SPACE,A,D,W,S,Q,Z,E,ENTER,TAB,SHIFT') as Record<string, Phaser.Input.Keyboard.Key>
      kb.addCapture('TAB,SPACE,UP,DOWN,LEFT,RIGHT')
    }
    const touchDevice = scene.sys.game.device.input.touch
    if (touchDevice) this.buildTouch(scene, opts)
  }

  private buildTouch(scene: Phaser.Scene, opts: { action?: boolean; switch?: boolean; vertical?: boolean; jump?: boolean }) {
    const mk = (x: number, y: number, r: number, label: string, on: (v: boolean) => void, color = 0xffffff) => {
      const c = scene.add.container(x, y).setScrollFactor(0).setDepth(1400)
      const g = scene.add.graphics()
      g.fillStyle(color, 0.28)
      g.fillCircle(0, 0, r)
      g.lineStyle(4, 0xffffff, 0.7)
      g.strokeCircle(0, 0, r)
      const t = txt(scene, 0, 0, label, r * 0.7, '#ffffff', { stroke: '#1d2a3a', strokeThickness: 4 }).setOrigin(0.5)
      c.add([g, t])
      c.setSize(r * 2.2, r * 2.2)
      c.setInteractive()
      c.on('pointerdown', () => {
        on(true)
        c.setAlpha(0.6)
      })
      const up = () => {
        on(false)
        c.setAlpha(1)
      }
      c.on('pointerup', up)
      c.on('pointerout', up)
      return c
    }
    if (opts.vertical) {
      mk(110, H - 210, 58, '▲', (v) => (this.touch.up = v))
      mk(110, H - 80, 58, '▼', (v) => (this.touch.down = v))
    } else {
      mk(100, H - 95, 62, '◀', (v) => (this.touch.left = v))
      mk(250, H - 95, 62, '▶', (v) => (this.touch.right = v))
    }
    if (opts.jump !== false)
      mk(W - 110, H - 100, 70, '⤒', (v) => {
        if (v && !this.touch.jump) this.touchJumpEdge = true
        this.touch.jump = v
      }, 0xd62828)
    if (opts.action)
      this.actionBtn = mk(W - 260, H - 80, 54, 'E', (v) => {
        if (v) this.touchActionEdge = true
      }, 0xf4b942)
    if (opts.switch)
      mk(W - 200, H - 220, 48, '⇄', (v) => {
        if (v) this.touchSwitchEdge = true
      }, 0x2a9d8f)
  }

  update() {
    const k = this.keys
    const d = (n: string) => !!k[n]?.isDown
    const j = (n: string) => !!k[n] && Phaser.Input.Keyboard.JustDown(k[n])
    this.left = d('LEFT') || d('A') || d('Q') || this.touch.left
    this.right = d('RIGHT') || d('D') || this.touch.right
    this.up = d('UP') || d('W') || d('Z') || this.touch.up
    this.down = d('DOWN') || d('S') || this.touch.down
    const kJump = j('SPACE') || j('UP') || j('W') || j('Z')
    this.jumpPressed = kJump || this.touchJumpEdge
    this.jump = d('SPACE') || d('UP') || d('W') || d('Z') || this.touch.jump
    this.actionPressed = j('E') || j('ENTER') || this.touchActionEdge
    this.switchPressed = j('TAB') || j('SHIFT') || this.touchSwitchEdge
    this.touchJumpEdge = this.touchActionEdge = this.touchSwitchEdge = false
  }

  highlightAction(on: boolean) {
    this.actionBtn?.setScale(on ? 1.15 : 1)
  }
}

// ------------------------------------------------------------------
//  HUD commun : jour, ressources, menu
// ------------------------------------------------------------------
export class Hud {
  private t: Record<string, Phaser.GameObjects.Text> = {}
  private off: () => void
  constructor(scene: Phaser.Scene, title: string, onMenu: () => void) {
    const d = 1300
    const g = scene.add.graphics().setScrollFactor(0).setDepth(d)
    g.fillStyle(C.ink, 0.78)
    g.fillRoundedRect(12, 10, 330, 54, 16)
    g.fillRoundedRect(352, 10, 330, 54, 16)
    txt(scene, 28, 22, title, 22, '#ffffff').setScrollFactor(0).setDepth(d + 1)
    const res: [string, string][] = [
      ['bois', 'ico_bois'],
      ['pierre', 'ico_pierre'],
      ['aide', 'ico_aide'],
    ]
    res.forEach(([k, ico], i) => {
      scene.add.image(384 + i * 104, 37, ico).setScrollFactor(0).setDepth(d + 1)
      this.t[k] = txt(scene, 406 + i * 104, 22, '0', 22, '#ffffff').setScrollFactor(0).setDepth(d + 1)
    })
    const menu = button(scene, W - 64, 38, '☰', onMenu, { w: 92, h: 56, color: C.ink, size: 28 })
    menu.setScrollFactor(0).setDepth(d + 1)
    this.refresh()
    this.off = Save.onChange(() => this.refresh())
    scene.events.once('shutdown', () => this.off())
  }
  refresh() {
    const r = Save.get().res
    for (const k of ['bois', 'pierre', 'aide'] as const) this.t[k]?.setText(String(r[k]))
  }
  /** petite animation quand on gagne une ressource */
  pulse(k: 'bois' | 'pierre' | 'aide') {
    const t = this.t[k]
    if (!t) return
    t.scene.tweens.add({ targets: t, scale: 1.4, yoyo: true, duration: 150 })
  }
}

/** Confirmation « retour à la carte » */
/** plein écran (Android, ordinateur ; l'iPhone ne le permet pas pour une page web) */
export function canFullscreen(scene: Phaser.Scene) {
  return scene.sys.game.device.fullscreen.available
}
export function toggleFullscreen(scene: Phaser.Scene) {
  if (!canFullscreen(scene)) return
  if (scene.scale.isFullscreen) {
    scene.scale.stopFullscreen()
    return
  }
  scene.scale.startFullscreen()
  // une fois en plein écran, on bloque l'écran en paysage quand le téléphone le permet
  const o = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }
  setTimeout(() => o?.lock?.('landscape').catch(() => undefined), 300)
}
/** petit bouton « Plein écran » ; ne s'affiche pas si l'appareil ne le permet pas */
export function fullscreenButton(scene: Phaser.Scene, x: number, y: number, opts: { w?: number; h?: number; size?: number } = {}) {
  if (!canFullscreen(scene)) return undefined
  const label = () => (scene.scale.isFullscreen ? 'Quitter plein écran' : 'Plein écran')
  const b = button(scene, x, y, label(), () => toggleFullscreen(scene), { w: opts.w ?? 200, h: opts.h ?? 50, size: opts.size ?? 18, color: C.ink })
  const upd = () => b.active && b.label.setText(label())
  scene.scale.on('enterfullscreen', upd)
  scene.scale.on('leavefullscreen', upd)
  b.once('destroy', () => {
    scene.scale.off('enterfullscreen', upd)
    scene.scale.off('leavefullscreen', upd)
  })
  return b
}

export function pauseMenu(scene: Phaser.Scene, onResume: () => void) {
  scene.physics?.world?.pause()
  const items: Phaser.GameObjects.GameObject[] = []
  const shade = scene.add.rectangle(0, 0, W, H, 0x000000, 0.55).setOrigin(0).setScrollFactor(0).setDepth(3000).setInteractive()
  items.push(shade)
  const fs = canFullscreen(scene)
  const top = fs ? H / 2 - 220 : H / 2 - 170
  items.push(panel(scene, W / 2 - 260, top, 520, fs ? 440 : 340).setScrollFactor(0).setDepth(3001))
  items.push(txt(scene, W / 2, top + 50, 'Pause', 44).setOrigin(0.5).setScrollFactor(0).setDepth(3002))
  const close = () => {
    items.forEach((i) => i.destroy())
    scene.physics?.world?.resume()
    onResume()
  }
  items.push(button(scene, W / 2, H / 2 - 20, 'Reprendre', close, { color: C.teal }).setScrollFactor(0).setDepth(3002))
  items.push(button(scene, W / 2, H / 2 + 80, 'Retour à la carte', () => scene.scene.start('Map'), { color: C.red }).setScrollFactor(0).setDepth(3002))
  const fb = fs ? fullscreenButton(scene, W / 2, H / 2 + 170, { w: 300, h: 60, size: 24 }) : undefined
  if (fb) items.push(fb.setScrollFactor(0).setDepth(3002))
}

export function fadeIn(scene: Phaser.Scene) {
  scene.cameras.main.fadeIn(400, 15, 29, 51)
}

const leaving = new WeakSet<Phaser.Scene>()
export function goto(scene: Phaser.Scene, key: string, data?: object) {
  // un double toucher ne doit pas lancer deux fois la scène suivante
  const cam = scene.cameras.main
  if (leaving.has(scene)) return
  leaving.add(scene)
  scene.events.once('shutdown', () => leaving.delete(scene))
  cam.fadeOut(350, 15, 29, 51)
  cam.once('camerafadeoutcomplete', () => scene.scene.start(key, data))
}
