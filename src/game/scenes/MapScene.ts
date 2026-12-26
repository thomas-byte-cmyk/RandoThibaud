import Phaser from 'phaser'
import { C, H, W } from '../constants'
import { Save } from '../save'
import { button, Dialogue, fullscreenButton, panel, say, txt } from '../ui'
import { Sfx } from '../audio'
import { make, poly } from '../art/util'
import { drawRefuge, REFUGE_H, REFUGE_W } from '../art/refuge'
import { ZONES, ZONE_ORDER, type ZoneId } from '../story/zones'
import { activeMain, dayAvailable, dayDef, finished, healProgress, markIntroSeen, objsInZone, pendingMain, startedSides, zoneUnlocked, LAST_DAY } from '../story/progress'
import { parseLines } from './ZoneScene'
import { UPGRADES } from '../story/upgrades'

const ICONS: Record<ZoneId, string> = {
  refuge: 'chalet',
  foret: 'sapin',
  village: 'church',
  lac: 'boathouse',
  scierie: 'sawmill',
  station: 'pylon',
  haute: 'boulder',
  grotte: 'cave_door',
  sommet: 'cross',
}

export class MapScene extends Phaser.Scene {
  private dlg!: Dialogue
  private busy = false
  constructor() {
    super('Map')
  }

  create() {
    healProgress()
    this.busy = false
    this.introRunning = false
    this.cameras.main.fadeIn(400, 15, 29, 51)
    this.dlg = new Dialogue(this)
    this.drawValley()
    this.drawNodes()
    this.drawPanel()

    const snd = button(this, W - 70, 40, Sfx.isMuted() ? 'Son : non' : 'Son : oui', () => {
      const m = Sfx.toggle()
      snd.label.setText(m ? 'Son : non' : 'Son : oui')
    }, { w: 120, h: 50, size: 18, color: C.ink })
    fullscreenButton(this, W - 250, 40, { w: 220 })

    if (dayAvailable() && !Save.get().dayIntroSeen) this.time.delayedCall(450, () => void this.intro())
  }

  private introRunning = false
  private async intro() {
    if (this.introRunning || !this.sys.isActive()) return
    this.introRunning = true
    this.busy = true
    const d = dayDef()
    // carton « Jour N »
    const shade = this.add.rectangle(0, 0, W, H, 0x0f1d33, 0.85).setOrigin(0).setDepth(1400)
    const t1 = txt(this, W / 2, H / 2 - 50, `Jour ${d.n}`, 80, C.goldS, { fontStyle: '700' }).setOrigin(0.5).setDepth(1401).setAlpha(0)
    const t2 = txt(this, W / 2, H / 2 + 40, d.titre, 44, '#ffffff').setOrigin(0.5).setDepth(1401).setAlpha(0)
    Sfx.fanfare()
    this.tweens.add({ targets: [t1, t2], alpha: 1, duration: 500 })
    // le carton disparaît tout seul, ou plus vite d'un simple toucher
    shade.setInteractive()
    await new Promise<void>((r) => {
      const ev = this.time.delayedCall(1900, () => r())
      shade.once('pointerdown', () => {
        ev.remove()
        r()
      })
    })
    shade.disableInteractive()
    this.tweens.add({ targets: [shade, t1, t2], alpha: 0, duration: 300 })
    await new Promise((r) => this.time.delayedCall(300, r))
    shade.destroy()
    t1.destroy()
    t2.destroy()
    await this.dlg.play(parseLines(d.intro))
    markIntroSeen()
    this.busy = false
    this.scene.restart()
  }

  // ------------------------------------------------------------------ dessin de la vallée
  private drawValley() {
    const night = !dayAvailable() && !finished()
    this.add.image(0, 0, finished() ? 'sky_sunset' : night ? 'sky_night' : 'sky_day').setOrigin(0).setDisplaySize(W, H)
    if (night) this.add.image(0, 0, 'stars').setOrigin(0)
    this.add.image(0, -40, finished() ? 'mtn_far_sunset' : 'mtn_far').setOrigin(0).setAlpha(0.9)
    const g = this.add.graphics()
    // grand sommet sans nom
    poly(g, [640, 300, 860, 70, 1080, 300], 0x7d8597)
    poly(g, [790, 160, 860, 70, 930, 160, 900, 150, 870, 170, 840, 150], 0xffffff)
    // haute montagne
    poly(g, [900, 360, 1080, 170, 1280, 330, 1280, 380], 0x8d939b)
    poly(g, [1030, 225, 1080, 170, 1140, 225, 1100, 215, 1070, 235], 0xffffff)
    // pistes de ski
    poly(g, [1050, 440, 1200, 300, 1280, 330, 1280, 470], 0xeef6ff)
    // vallée
    g.fillStyle(0x7cc06a, 1)
    g.fillRoundedRect(440, 330, 900, 420, 120)
    g.fillStyle(0x6ab04c, 1)
    g.fillEllipse(800, 560, 760, 300)
    // forêt (gauche)
    g.fillStyle(0x3a7d44, 1)
    g.fillEllipse(560, 430, 240, 170)
    // lac
    g.fillStyle(0x4aa3c8, 1)
    g.fillEllipse(1020, 590, 260, 120)
    g.fillStyle(0x8fd3ee, 1)
    g.fillEllipse(990, 575, 140, 40)
    // rivière vers la scierie
    g.lineStyle(10, 0x4aa3c8, 1)
    g.beginPath()
    g.moveTo(900, 600)
    g.lineTo(760, 650)
    g.lineTo(600, 600)
    g.lineTo(500, 420)
    g.lineTo(540, 300)
    g.strokePath()
    // chemins pointillés depuis le refuge
    const from = ZONES.refuge.map
    for (const z of ZONE_ORDER) {
      if (z === 'refuge' || !zoneUnlocked(z)) continue
      const to = ZONES[z].map
      const n = Math.max(3, Math.floor(Phaser.Math.Distance.Between(from.x, from.y, to.x, to.y) / 18))
      for (let i = 1; i < n; i++) {
        const x = from.x + ((to.x - from.x) * i) / n
        const y = from.y + ((to.y - from.y) * i) / n
        g.fillStyle(0xfff6e5, 0.9)
        g.fillCircle(x, y, 3.5)
      }
    }
    // sapins décoratifs
    for (const [x, y, s] of [
      [500, 470, 0.45],
      [560, 500, 0.5],
      [620, 450, 0.4],
      [470, 400, 0.35],
      [1210, 520, 0.4],
      [900, 690, 0.4],
    ] as const)
      this.add.image(x, y, 'sapin').setOrigin(0.5, 1).setScale(s)
    if (night) {
      const ov = this.add.rectangle(0, 0, W, H, 0x0a1430, 0.35).setOrigin(0)
      void ov
    }
  }

  private drawNodes() {
    const pend = new Set(objsInZone('refuge').length ? ['refuge'] : [])
    for (const z of ZONE_ORDER) if (objsInZone(z).some((o) => !o.side) || (z === 'refuge' && activeMain().some((o) => o.build))) pend.add(z)
    for (const z of ZONE_ORDER) {
      const def = ZONES[z]
      const open = zoneUnlocked(z)
      if (z === 'grotte' && !open) continue
      const { x, y } = def.map
      const c = this.add.container(x, y)
      const g = this.add.graphics()
      g.fillStyle(0x000000, 0.25)
      g.fillCircle(3, 6, 50)
      g.fillStyle(open ? 0xfff6e5 : 0xb8bec6, 1)
      g.fillCircle(0, 0, 50)
      g.lineStyle(5, open ? C.ink : 0x6c757d, 1)
      g.strokeCircle(0, 0, 50)
      c.add(g)
      if (z === 'refuge') {
        if (this.textures.exists('refuge_map')) this.textures.remove('refuge_map')
        make(this, 'refuge_map', REFUGE_W, REFUGE_H, (gg) => drawRefuge(gg, (id) => Save.hasUpgrade(id)))
      }
      const ic = this.add.image(0, 4, z === 'refuge' ? 'refuge_map' : ICONS[z])
      const s = Math.min(78 / ic.width, 78 / ic.height)
      ic.setScale(s)
      if (!open) ic.setTintFill(0x7a828c)
      c.add(ic)
      const label = txt(this, 0, 62, open ? def.nom : `Jour ${def.unlock}`, 19, '#ffffff', { stroke: '#1d2a3a', strokeThickness: 5, align: 'center' }).setOrigin(0.5, 0)
      c.add(label)
      if (pend.has(z)) {
        const b = txt(this, 38, -40, '!', 44, C.goldS, { stroke: '#1d2a3a', strokeThickness: 7, fontStyle: '700' }).setOrigin(0.5)
        c.add(b)
        this.tweens.add({ targets: b, y: -50, yoyo: true, repeat: -1, duration: 450 })
      }
      c.setSize(110, 110)
      c.setInteractive({ useHandCursor: true })
      c.on('pointerdown', () => c.setScale(0.94))
      c.on('pointerout', () => c.setScale(1))
      c.on('pointerup', () => {
        c.setScale(1)
        if (this.busy || this.dlg.active) return
        if (!open) {
          Sfx.wrong()
          say(this, c, def.id === 'sommet' ? 'Trop tôt : personne ne connaît encore le chemin.' : `Accessible au jour ${def.unlock}.`, 1800)
          return
        }
        Sfx.click()
        this.busy = true
        this.cameras.main.fadeOut(350, 15, 29, 51)
        this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Zone', { zone: z, x: z === 'grotte' ? 260 : 200 }))
      })
    }
  }

  private drawPanel() {
    const x0 = 14
    const w = 410
    const s = Save.get()
    panel(this, x0, 14, w, H - 110, C.cream, 0.95)
    let y = 30
    if (finished()) {
      txt(this, x0 + 22, y, 'Exploration libre', 32, C.redS, { fontStyle: '700' })
      y += 50
      txt(this, x0 + 22, y, 'Le refuge est rouvert ! Vous pouvez encore chercher les edelweiss, photographier les panoramas, écouter Gaston et rejouer aux mini-jeux depuis le journal.', 21, C.inkS, { wordWrap: { width: w - 44 }, lineSpacing: 4 })
    } else {
      const shown = dayAvailable() ? s.day : s.day - 1
      txt(this, x0 + 22, y, `Jour ${Math.max(1, shown)} / ${LAST_DAY}`, 30, C.redS, { fontStyle: '700' })
      txt(this, x0 + w - 22, y + 6, `${UPGRADES.filter((u) => Save.hasUpgrade(u.id)).length}/${UPGRADES.length} travaux`, 18, '#6b6b6b').setOrigin(1, 0)
      y += 42
      if (dayAvailable()) {
        txt(this, x0 + 22, y, dayDef().titre, 24, C.inkS, { fontStyle: '700', wordWrap: { width: w - 44 } })
        y += 42
        const all = dayDef().objs
        const actives = new Set(activeMain().map((o) => o.id))
        for (const o of all) {
          const done = Save.isDone(o.id)
          const can = actives.has(o.id)
          if (!done && !can && pendingMain().length > 4) continue
          const mark = done ? '✓' : can ? '•' : '…'
          const col = done ? '#2a7d44' : can ? C.inkS : '#9a9a9a'
          const t = txt(this, x0 + 48, y, o.text + (o.gather && !done ? ` (${(Save.flag(`g.${o.id}`) as number) || 0}/${o.gather.n})` : ''), 19, col, { wordWrap: { width: w - 80 } })
          txt(this, x0 + 24, y - 2, mark, 22, col, { fontStyle: '700' })
          y += t.height + 4
          txt(this, x0 + 48, y, ZONES[o.zone].nom, 15, '#8a8a8a')
          y += 24
          if (y > H - 200) break
        }
      } else {
        txt(this, x0 + 22, y, 'Journée terminée !', 26, C.inkS, { fontStyle: '700' })
        y += 44
        const t = txt(this, x0 + 22, y, `La suite de l’histoire (jour ${s.day}) arrive demain.\n\nEn attendant, vous pouvez explorer, ramasser des ressources, chercher les edelweiss et les quêtes secrètes (les « ? » bleus).`, 20, C.inkS, { wordWrap: { width: w - 44 }, lineSpacing: 4 })
        y += t.height + 16
        const now = new Date()
        const mid = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
        const mins = Math.max(1, Math.round((mid.getTime() - now.getTime()) / 60000))
        txt(this, x0 + 22, y, `Prochain jour dans ${Math.floor(mins / 60)} h ${String(mins % 60).padStart(2, '0')}`, 20, '#2a9d8f', { fontStyle: '700' })
        y += 40
      }
    }
    const sides = startedSides()
    if (sides.length && y < H - 200) {
      y += 6
      txt(this, x0 + 22, y, 'Quêtes secrètes en cours', 19, '#3d7ea6', { fontStyle: '700' })
      y += 28
      for (const o of sides.slice(0, 2)) {
        const t = txt(this, x0 + 48, y, `${o.text} — ${ZONES[o.zone].nom}`, 17, '#3d7ea6', { wordWrap: { width: w - 80 } })
        txt(this, x0 + 24, y - 2, '?', 20, '#3d7ea6', { fontStyle: '700' })
        y += t.height + 8
      }
    }
    button(this, x0 + w / 2 - 100, H - 52, 'Journal', () => !this.busy && this.scene.start('Journal', {}), { w: 190, h: 64, size: 26, color: C.teal })
    button(this, x0 + w / 2 + 100, H - 52, 'Accueil', () => !this.busy && this.scene.start('Title'), { w: 190, h: 64, size: 26, color: C.ink })
  }
}
