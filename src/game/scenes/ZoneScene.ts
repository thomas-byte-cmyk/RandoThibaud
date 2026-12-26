import Phaser from 'phaser'
import { C, H, W } from '../constants'
import { PlatformerScene, type Interaction } from '../platformer'
import { floatText, say, txt, unlockAchievement, type Line, type Speaker } from '../ui'
import { Save, type Res } from '../save'
import { Sfx } from '../audio'
import { OUTFITS } from '../art/characters'
import { drawRefuge, REFUGE_H, REFUGE_W } from '../art/refuge'
import { make } from '../art/util'
import { runMini, type MiniResult } from '../mini/base'
import { ZONES, ZONE_ORDER, EDEL_TOTAL, PANO_TOTAL, type ZoneDef, type ZoneId } from '../story/zones'
import type { Ctx, MiniKey, Obj } from '../story/types'
import { GASTON, IDLE } from '../story/days'
import { UPGRADES, type Upgrade } from '../story/upgrades'
import { activeMain, closeDay, dayAvailable, dayComplete, dayDef, effDay, finished, healProgress, objsInZone, pendingMain, zoneUnlocked } from '../story/progress'
import { autotest, buildMenu, card, Layer, wardrobe } from './overlays'
import { anim } from '../look'

const CODES: Record<string, Speaker> = {
  T: 'thibaud',
  M: 'marion',
  N: 'narration',
  B: 'bouquetin',
  K: 'kevin',
  MM: 'marmotte',
  R: 'rosa',
  Z: 'zbinden',
  G: 'gaston',
  RO: 'rosli',
  F: 'fritz',
  U: 'ueli',
  KA: 'kalin',
  L: 'lina',
  V1: 'villageois1',
  V2: 'villageois2',
}
export function parseLines(lines: string[]): Line[] {
  return lines.map((l) => {
    const i = l.indexOf('> ')
    const code = l.slice(0, i)
    return { who: CODES[code] ?? 'narration', text: l.slice(i + 2) }
  })
}

const MINI_KEYS: Record<MiniKey, string> = {
  Atelier: 'MG_Atelier',
  Surveillance: 'MG_Surveillance',
  Tri: 'MG_Tri',
  Plans: 'MG_Plans',
  Code: 'MG_Code',
  Ski: 'MG_Ski',
}

interface Marker {
  obj: Obj
  objs: Phaser.GameObjects.GameObject[]
  inter: Interaction
}

export class ZoneScene extends PlatformerScene implements Ctx {
  def!: ZoneDef
  startX = 200
  npcs: Record<string, Phaser.GameObjects.Image> = {}
  private npcIdle: Record<string, Interaction> = {}
  private markers: Marker[] = []
  private refugeImg?: Phaser.GameObjects.Image
  private refugeSign?: Phaser.GameObjects.Text
  private dark?: Phaser.GameObjects.Image
  private objBanner!: Phaser.GameObjects.Text
  private objBannerBg!: Phaser.GameObjects.Graphics
  private ending = false

  constructor() {
    super('Zone')
  }

  init(d: { zone: ZoneId; x?: number }) {
    this.def = ZONES[d.zone]
    this.startX = d.x ?? 200
    this.npcs = {}
    this.npcIdle = {}
    this.markers = []
    this.refugeImg = undefined
    this.dark = undefined
    this.ending = false
  }

  create() {
    healProgress()
    const def = this.def
    const ev = dayAvailable() ? Save.get().day : 0
    const theme = def.themeByDay?.[ev] ?? def.theme
    this.setupWorld(def.nom, theme, def.w)

    // --- terrain
    let x = 0
    const gaps = [...def.gaps].sort((a, b) => a[0] - b[0])
    for (const [g1, g2] of gaps) {
      if (g1 > x) this.ground(x, g1, def.ground, 600, def.groundTint)
      if (def.id === 'lac' || def.id === 'scierie') this.add.tileSprite(g1, 610, g2 - g1, 160, 'water').setOrigin(0).setDepth(9)
      x = g2
    }
    if (x < def.w) this.ground(x, def.w, def.ground, 600, def.groundTint)
    for (const [lx, ly, lw] of def.ledges) this.ledge(lx, ly, lw, def.ledgeTex)
    this.checkpoints = [120, ...gaps.map(([, g2]) => g2 + 60)]

    // --- décor
    for (const [k, dx, dy, s, depth, tint] of def.decor) {
      if (!this.textures.exists(k)) continue
      if (k === 'sign') continue
      const im = this.add.image(dx, dy ?? 600, k).setOrigin(0.5, 1).setScale(s ?? 1).setDepth(depth ?? 5)
      if (tint) im.setTint(tint)
      if (theme === 'night') im.setTint(0x8090c0)
    }
    if (def.id === 'refuge') this.buildRefuge()
    if (def.id === 'sommet' && Save.isDone('d15.photo')) this.bench(2380)
    if (def.id === 'haute' && !Save.isDone('d14.marmottes')) this.add.image(ZONES.haute.spots.congere + 60, 600, 'snowdrift').setOrigin(0.5, 1).setScale(1.6).setDepth(8)

    // --- panneau de sortie
    this.add.image(90, 600, 'sign').setOrigin(0.5, 1).setDepth(6)
    txt(this, 90, 470, def.id === 'grotte' ? 'Refuge' : 'Carte', 18, '#ffffff', { stroke: '#1d2a3a', strokeThickness: 4 }).setOrigin(0.5).setDepth(7)
    this.interactions.push({
      x: 90,
      y: 540,
      range: 90,
      enabled: true,
      use: () => {
        if (def.id === 'grotte') this.goZone('refuge', ZONES.refuge.spots.cave)
        else this.leave()
      },
    })

    this.makeHeroes(this.startX, 470)
    this.buildResources()
    this.buildEdelweiss()
    this.buildPanorama()
    this.buildNpcs()
    this.buildBernard()
    this.buildMarmots()
    this.slow = def.id === 'haute' && !Save.hasItem('raquettes') ? 0.6 : 1

    this.weather(theme)
    if (def.id === 'grotte') this.buildDark()

    // --- bandeau d'objectif
    this.objBannerBg = this.add.graphics().setScrollFactor(0).setDepth(1300)
    this.objBanner = txt(this, 28, 78, '', 19, '#ffffff', { wordWrap: { width: 600 } }).setScrollFactor(0).setDepth(1301)
    this.refreshObjectives()

    // première visite
    const fk = `visit.${def.id}`
    if (!Save.flag(fk)) {
      Save.setFlag(fk, true)
      this.time.delayedCall(700, () => say(this, this.ma, def.sous, 2600))
    }
    if (dayComplete()) this.time.delayedCall(300, () => void this.endOfDay())
  }

  update(_t: number, dt: number) {
    this.heroUpdate(dt)
    if (this.dark) this.dark.setPosition(this.lead.x, this.lead.y - 30)
  }

  // ================================================================ construction de la zone
  private buildRefuge() {
    const cx = 1100
    this.redrawRefuge()
    // établi, armoire, boîte aux lettres, trappe
    const sp = this.def.spots
    this.add.image(sp.etabli, 600, 'workbench').setOrigin(0.5, 1).setDepth(6)
    this.add.image(sp.armoire, 600, 'wardrobe').setOrigin(0.5, 1).setDepth(6)
    this.add.image(sp.boite, 600, 'mailbox').setOrigin(0.5, 1).setDepth(6)
    txt(this, sp.etabli, 470, 'Établi', 18, '#ffffff', { stroke: '#1d2a3a', strokeThickness: 4 }).setOrigin(0.5).setDepth(7)
    txt(this, sp.armoire, 400, 'Garde-robe', 18, '#ffffff', { stroke: '#1d2a3a', strokeThickness: 4 }).setOrigin(0.5).setDepth(7)
    this.interactions.push({
      x: sp.etabli,
      y: 540,
      range: 80,
      enabled: true,
      use: () => this.openWorkbench(),
    })
    this.interactions.push({
      x: sp.armoire,
      y: 540,
      range: 70,
      enabled: true,
      use: () => new Promise<void>((r) => wardrobe(this, r)),
    })
    this.interactions.push({
      x: sp.boite,
      y: 540,
      range: 70,
      enabled: true,
      use: () => {
        this.scene.start('Journal', { back: { zone: 'refuge', x: this.lead.x } })
      },
    })
    if (Save.isDone('d13.trappe') || finished()) {
      this.add.image(sp.cave, 600, 'cave_door').setOrigin(0.5, 1).setDepth(5).setScale(0.8)
      this.interactions.push({ x: sp.cave, y: 540, range: 60, enabled: true, use: () => this.goZone('grotte', 260) })
    }
    if (Save.isDone('d16.verdict')) {
      const b = this.add.image(cx + 60, 170, 'ibex').setOrigin(0.5, 1).setDepth(4).setScale(0.9)
      this.tweens.add({ targets: b, angle: 3, yoyo: true, repeat: -1, duration: 2000 })
    }
    if (Save.hasUpgrade('fontaine')) this.add.image(cx + 380, 600, 'fountain').setOrigin(0.5, 1).setDepth(6).setScale(0.8)
    if (Save.hasUpgrade('lanternes'))
      for (const lx of [cx - 420, cx - 250, cx + 260, cx + 420]) {
        const l = this.add.image(lx, 470, 'lantern').setDepth(6)
        this.tweens.add({ targets: l, alpha: 0.75, yoyo: true, repeat: -1, duration: 900 + lx % 400 })
      }
  }

  /** le banc gravé du sommet (comme sur leur photo) */
  bench(x: number) {
    make(this, 'banc', 220, 120, (g) => {
      g.fillStyle(0x8a7a68, 1)
      g.fillRoundedRect(20, 70, 34, 50, 6)
      g.fillRoundedRect(150, 70, 34, 50, 6)
      g.fillStyle(0xa89580, 1)
      g.fillRoundedRect(4, 56, 200, 22, 10)
      g.fillRoundedRect(150, 4, 26, 70, 6)
      g.fillRoundedRect(90, 8, 128, 26, 8)
      g.lineStyle(2, 0x6b5d4d, 1)
      g.lineBetween(12, 66, 196, 66)
      g.fillStyle(0x5a4c3c, 1)
      for (const [dx, w] of [[100, 8], [112, 6], [122, 10], [140, 4], [150, 8], [166, 10], [180, 6], [192, 10]] as const) g.fillRect(dx, 17, w, 8)
    })
    this.add.image(x, 600, 'banc').setOrigin(0.5, 1).setDepth(6)
  }

  redrawRefuge() {
    const key = 'refuge_now'
    if (this.textures.exists(key)) this.textures.remove(key)
    make(this, key, REFUGE_W, REFUGE_H, (g) => drawRefuge(g, (id) => Save.hasUpgrade(id)))
    if (this.refugeImg) this.refugeImg.setTexture(key)
    else this.refugeImg = this.add.image(1100, 600, key).setOrigin(0.5, 450 / REFUGE_H).setDepth(4)
    if (Save.hasUpgrade('enseigne') && !this.refugeSign)
      this.refugeSign = txt(this, 1100 - 30, 373, 'REFUGE DES DEUX-SAPINS', 15, '#fff6e5', { fontStyle: '700' }).setOrigin(0.5).setDepth(5)
  }

  private buildResources() {
    const tex: Record<Res, string> = { bois: 'res_bois', pierre: 'res_pierre', aide: 'res_aide' }
    this.def.res.forEach((r, i) => {
      const id = `res.${this.def.id}.${i}`
      if (Save.pickedToday(id)) return
      const y = (r.y ?? 600) - 34
      this.pickup(r.x, y, tex[r.kind], () => {
        Save.pick(id)
        Save.add(r.kind, 1)
        this.hud.pulse(r.kind)
        floatText(this, r.x, y - 30, `+1 ${r.kind}`, '#ffffff', 24)
        this.gathered(r.kind)
      })
    })
  }

  private gathered(kind: Res) {
    const carry = ((Save.flag('carry') as number) || 0) + 1
    Save.setFlag('carry', carry)
    if (carry === 10) say(this, this.follower, 'Dix charges ! On compte ça comme notre séance de crossfit du jour.', 2600)
    if (carry >= 30) unlockAchievement(this, 'farmer')
    for (const o of activeMain()) {
      if (!o.gather || o.gather.kind !== kind || o.zone !== this.def.id) continue
      const k = `g.${o.id}`
      const n = ((Save.flag(k) as number) || 0) + 1
      Save.setFlag(k, n)
      if (n >= o.gather.n) void this.complete(o)
      else floatText(this, this.lead.x, this.lead.y - 140, `${n} / ${o.gather.n}`, C.goldS, 26)
    }
    this.refreshBanner()
  }

  private buildEdelweiss() {
    this.def.edel.forEach(([ex, ey], i) => {
      const id = `edel.${this.def.id}.${i}`
      if (Save.has(id)) {
        this.add.image(ex, ey, 'edelweiss').setDepth(15).setAlpha(0.3)
        return
      }
      const glow = this.add.image(ex, ey, 'spark').setDepth(14).setScale(2).setAlpha(0.6)
      this.tweens.add({ targets: glow, angle: 360, repeat: -1, duration: 3000 })
      this.pickup(ex, ey, 'edelweiss', () => {
        glow.destroy()
        Save.collect(id)
        const n = Save.get().collected.filter((c) => c.startsWith('edel.')).length
        floatText(this, ex, ey - 30, `Edelweiss ${n}/${EDEL_TOTAL}`, '#ffffff', 24)
        if (n === 1) say(this, this.follower, 'Un edelweiss ! On ne le cueille pas : on le note dans le journal.', 2800)
        if (n >= EDEL_TOTAL) unlockAchievement(this, 'edelweiss')
      })
    })
  }

  private buildPanorama() {
    const p = this.def.panorama
    const y = p.y ?? 600
    this.add.image(p.x, y, 'telescope').setOrigin(0.5, 1).setDepth(6)
    const id = `pano.${this.def.id}`
    this.interactions.push({
      x: p.x,
      y: y - 60,
      range: 70,
      enabled: true,
      use: async () => {
        this.cameras.main.flash(300, 255, 255, 255)
        Sfx.swoosh()
        const isNew = Save.collect(id)
        await card(this, { kicker: isNew ? 'Nouveau panorama !' : 'Panorama', titre: p.nom, texte: p.texte, color: C.gold })
        const n = Save.get().collected.filter((c) => c.startsWith('pano.')).length
        if (n >= PANO_TOTAL) unlockAchievement(this, 'panoramas')
      },
    })
  }

  private npcTex(id: string) {
    if (id === 'kevin') return { key: 'kevin', scale: 1.5 }
    if (id === 'bernard') return { key: 'ibex', scale: 1 }
    return { key: `npc_${id}`, scale: 0.9 }
  }

  private spawnNpc(id: string, x: number, flip = false) {
    if (this.npcs[id]) {
      this.npcs[id].x = x
      return this.npcs[id]
    }
    const t = this.npcTex(id)
    const im = this.add.image(x, 600, t.key).setOrigin(0.5, 1).setScale(t.scale).setDepth(12).setFlipX(flip)
    this.tweens.add({ targets: im, scaleY: t.scale * 1.02, yoyo: true, repeat: -1, duration: 900 + Math.random() * 400 })
    this.npcs[id] = im
    const it: Interaction = { x, y: 540, range: 80, enabled: true, use: () => this.idleTalk(id) }
    this.npcIdle[id] = it
    this.interactions.push(it)
    return im
  }

  private buildNpcs() {
    const day = effDay()
    for (const n of this.def.npcs) if ((n.from ?? 1) <= day) this.spawnNpc(n.id, n.x, n.flip)
    if (this.def.id === 'foret' && Save.isDone('d2.kevin')) this.spawnNpc('kevin', this.def.spots.kevin)
  }

  private async idleTalk(id: string) {
    if (id === 'gaston') return this.gastonAdvice()
    const lines = IDLE[id]
    if (!lines) return
    const k = `idle.${id}`
    const i = ((Save.flag(k) as number) || 0) % lines.length
    Save.setFlag(k, i + 1)
    await this.talk(lines[i])
  }

  private async gastonAdvice() {
    const heard = Save.get().collected.filter((c) => c.startsWith('gaston.')).length
    if (Save.pickedToday('gaston') || heard >= GASTON.length) {
      await this.talk('G> Je n’ai plus de conseil aujourd’hui. Revenez demain, j’en aurai un tout neuf. Enfin, un tout vieux.')
      return
    }
    Save.pick('gaston')
    const i = heard
    await this.talk('G> Ah ! Le conseil du jour :', `G> « ${GASTON[i]} »`)
    Save.collect(`gaston.${i}`)
    Save.get().stats.gaston++
    Save.changed()
    floatText(this, this.lead.x, this.lead.y - 140, `Conseil de Gaston n°${i + 1}`, C.goldS, 24)
    if (heard + 1 >= 10) unlockAchievement(this, 'gaston10')
    await this.talk(Phaser.Utils.Array.GetRandom(['M> Noté. Dans la rubrique « à ne jamais faire ».', 'T> Merci Gaston. Vraiment. Je crois.', 'M> On va… y réfléchir très fort.', 'T> C’est un conseil… audacieux.']))
  }

  /** Monsieur Bernard bloque le passage une fois par jour, quelque part */
  private buildBernard() {
    const bx = this.def.bernard
    if (!bx || effDay() < 5 || finished()) return
    const key = `bernard|${Save.get().day}|${new Date().toDateString()}`
    if (Save.flag(key)) return
    const candidates = ZONE_ORDER.filter((z) => ZONES[z].bernard && zoneUnlocked(z))
    const h = [...key].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
    if (candidates[h % candidates.length] !== this.def.id) return
    const b = this.add.image(bx, 600, 'ibex').setOrigin(0.5, 1).setDepth(12).setFlipX(true)
    const wall = this.wall(bx - 40)
    const it: Interaction = {
      x: bx - 70,
      y: 540,
      range: 110,
      enabled: true,
      use: async () => {
        const pool: string[][] = [
          ['B> …', 'T> Encore vous ?', 'B> (mâche un morceau de panneau « Défense de passer »)'],
          ['B> …', 'M> Monsieur Bernard. On en a déjà parlé.', 'B> (regarde ailleurs, très lentement)'],
          ['B> …', 'T> Il a mangé mon gant. Il a mangé MON GANT.', 'B> (rote poliment)'],
          ['B> …', 'M> Tu sais que tu es dans le journal, maintenant ? Rubrique « nuisibles ».', 'B> (semble flatté)'],
          ['B> …', 'T> On a un croissant. Il est à toi si tu bouges.', 'B> (bouge d’un centimètre, prend le croissant, revient)'],
        ]
        await this.talk(...pool[h % pool.length])
        const k = await this.choose('marion', 'Que faire ?', ['Attendre qu’il s’en aille', 'Le regard « secrétariat, lundi 8 h »', 'Lui faire un compliment sur ses cornes'])
        if (k === 0) await this.talk('N> Dix minutes plus tard, Monsieur Bernard s’en va. Sans raison. Comme il était venu.')
        else if (k === 1) await this.talk('M> (regard noir)', 'N> Monsieur Bernard recule. Il a appris à respecter ce regard-là.')
        else await this.talk('T> Elles sont… vraiment très belles, vos cornes.', 'B> (bombe le torse et s’éloigne, ravi)')
        Save.setFlag(key, true)
        Save.get().stats.bernard++
        Save.changed()
        if (Save.get().stats.bernard >= 5) unlockAchievement(this, 'bernard5')
        wall.destroy()
        it.enabled = false
        this.tweens.add({ targets: b, x: bx + 500, y: 300, alpha: 0, duration: 1400, onComplete: () => b.destroy() })
      },
    }
    this.interactions.push(it)
  }

  private buildMarmots() {
    for (const mx of this.def.marmots ?? []) {
      const m = this.add.image(mx, 600, 'marmot').setOrigin(0.5, 1).setDepth(11)
      this.time.addEvent({
        delay: 2500 + Math.random() * 2000,
        loop: true,
        callback: () => {
          if (!m.active) return
          m.setTexture('marmot_alarm')
          this.time.delayedCall(700, () => m.active && m.setTexture('marmot'))
        },
      })
    }
  }

  private weather(theme: string) {
    if (!this.textures.exists('flake')) {
      make(this, 'flake', 8, 8, (g) => {
        g.fillStyle(0xffffff, 1)
        g.fillCircle(4, 4, 3)
      })
      make(this, 'drop', 4, 18, (g) => {
        g.fillStyle(0xa8c8ff, 0.8)
        g.fillRect(1, 0, 2, 18)
      })
    }
    const storm = this.def.id === 'refuge' && dayAvailable() && Save.get().day === 6 && !Save.isDone('d6.abri')
    if (storm) {
      this.add.particles(0, -20, 'drop', { x: { min: 0, max: W }, speedY: { min: 700, max: 900 }, speedX: -150, lifespan: 1200, quantity: 4, frequency: 30 }).setScrollFactor(0).setDepth(800)
      this.time.addEvent({ delay: 4000, loop: true, callback: () => this.cameras.main.flash(120, 200, 200, 255) })
    } else if (theme === 'snow' || theme === 'high' || (theme === 'night' && this.def.id === 'station')) {
      this.add.particles(0, -20, 'flake', { x: { min: 0, max: W }, speedY: { min: 40, max: 110 }, speedX: { min: -30, max: 30 }, lifespan: 9000, quantity: 1, frequency: 140, scale: { min: 0.5, max: 1.2 } }).setScrollFactor(0).setDepth(800)
    }
  }

  private buildDark() {
    if (!this.textures.exists('darkness')) {
      const c = this.textures.createCanvas('darkness', 2800, 1600)
      if (c) {
        const ctx = c.getContext()
        const grd = ctx.createRadialGradient(1400, 800, 120, 1400, 800, 420)
        grd.addColorStop(0, 'rgba(5,8,20,0)')
        grd.addColorStop(1, 'rgba(5,8,20,0.93)')
        ctx.fillStyle = grd
        ctx.fillRect(0, 0, 2800, 1600)
        c.refresh()
      }
    }
    this.dark = this.add.image(0, 0, 'darkness').setDepth(1200)
  }

  // ================================================================ missions
  refreshObjectives() {
    for (const m of this.markers) {
      m.objs.forEach((o) => o.destroy())
      m.inter.enabled = false
    }
    this.markers = []
    if (this.ending) return
    const objs = objsInZone(this.def.id).filter((o) => !o.gather && !o.build)
    const usedNpc = new Set<string>()
    for (const o of objs) {
      if (o.npc && usedNpc.has(o.npc)) continue
      if (o.npc) usedNpc.add(o.npc)
      const spotX = this.def.spots[o.spot] ?? 600
      let x = spotX
      let topY = 430
      if (o.npc) {
        const existing = this.npcs[o.npc]
        const sprite = existing && o.side ? existing : this.spawnNpc(o.npc, spotX)
        x = sprite.x
        topY = 600 - sprite.displayHeight - 10
      }
      const isLedgeSpot = this.def.id === 'haute' && o.spot === 'telephone'
      if (isLedgeSpot) topY = 230
      const blockers: Phaser.GameObjects.GameObject[] = []
      if (o.npc === 'bernard') blockers.push(this.wall(x - 40))
      const mark = txt(this, x, topY, o.side ? '?' : '!', 54, o.side ? '#7ec8f0' : C.goldS, { stroke: '#1d2a3a', strokeThickness: 8, fontStyle: '700' }).setOrigin(0.5, 1).setDepth(950)
      this.tweens.add({ targets: mark, y: topY - 14, yoyo: true, repeat: -1, duration: 500, ease: 'Sine.easeInOut' })
      const glow = this.add.image(x, isLedgeSpot ? 300 : 560, 'spark').setDepth(13).setScale(1.6).setAlpha(0.5)
      this.tweens.add({ targets: glow, angle: 360, repeat: -1, duration: 3000 })
      const inter: Interaction = {
        x: o.npc === 'bernard' ? x - 70 : x,
        y: isLedgeSpot ? 330 : 540,
        range: o.npc === 'bernard' ? 110 : 90,
        enabled: true,
        who: o.who,
        use: () => this.runObj(o),
      }
      this.interactions.push(inter)
      this.markers.push({ obj: o, objs: [mark, glow, ...blockers], inter })
    }
    for (const [id, it] of Object.entries(this.npcIdle)) {
      it.enabled = !objs.some((o) => o.npc === id)
      it.x = this.npcs[id].x
    }
    // établi : marqueur si une construction est attendue
    if (this.def.id === 'refuge') {
      const b = activeMain().find((o) => o.build)
      if (b) {
        const x = this.def.spots.etabli
        const mark = txt(this, x, 430, '!', 54, C.goldS, { stroke: '#1d2a3a', strokeThickness: 8, fontStyle: '700' }).setOrigin(0.5, 1).setDepth(950)
        this.tweens.add({ targets: mark, y: 416, yoyo: true, repeat: -1, duration: 500 })
        this.markers.push({ obj: b, objs: [mark], inter: { x: -999, y: 0, range: 0, enabled: false, use: () => undefined } })
      }
    }
    this.refreshBanner()
  }

  private refreshBanner() {
    if (!this.objBanner) return
    let s = ''
    if (finished()) s = 'Exploration libre : edelweiss, panoramas, conseils de Gaston…'
    else if (!dayAvailable()) s = 'Journée terminée ! La suite de l’histoire arrive demain.'
    else {
      const here = activeMain().filter((o) => o.zone === this.def.id)
      const o = here[0] ?? activeMain()[0]
      if (o) {
        let t = o.text
        if (o.gather) t += ` (${(Save.flag(`g.${o.id}`) as number) || 0}/${o.gather.n})`
        s = o.zone === this.def.id ? `Objectif : ${t}` : `Objectif ailleurs : ${t} — ${ZONES[o.zone].nom}`
      }
    }
    this.objBanner.setText(s)
    this.objBannerBg.clear()
    if (s) {
      this.objBannerBg.fillStyle(C.ink, 0.72)
      this.objBannerBg.fillRoundedRect(12, 70, Math.min(640, this.objBanner.width + 32), this.objBanner.height + 16, 12)
    }
  }

  private async runObj(o: Obj) {
    const res = o.run ? await o.run(this) : true
    if (res === false) return
    await this.complete(o)
  }

  async complete(o: Obj, alreadyMarked = false) {
    if (Save.isDone(o.id) && !alreadyMarked) return
    Save.markDone(o.id)
    Sfx.success()
    floatText(this, this.lead.x, this.lead.y - 150, o.side ? 'Quête secrète réussie !' : 'Mission accomplie !', C.goldS, 30)
    if (o.npc === 'bernard' && this.npcs.bernard) {
      const b = this.npcs.bernard
      delete this.npcs.bernard
      this.npcIdle.bernard.enabled = false
      delete this.npcIdle.bernard
      this.tweens.add({ targets: b, x: b.x + 600, y: 350, alpha: 0, duration: 1600, onComplete: () => b.destroy() })
    }
    this.refreshObjectives()
    if (dayComplete()) await this.endOfDay()
  }

  private async endOfDay() {
    if (this.ending) return
    this.ending = true
    const d = dayDef()
    await this.wait(600)
    if (d.outro.length) await this.talk(...d.outro)
    const n = closeDay()
    if (n >= 7) unlockAchievement(this, 'semaine')
    this.refreshObjectives()
    await this.dayDoneCard(n)
    this.ending = false
    this.refreshObjectives()
  }

  private dayDoneCard(n: number) {
    return new Promise<void>((resolve) => {
      Sfx.fanfare()
      const L = new Layer(this, 2600)
      L.shade(0.7)
      const root = L.add(this.add.container(W / 2, H / 2), 1)
      const g = this.add.graphics()
      g.fillStyle(C.ink, 1)
      g.fillRoundedRect(-380, -250, 760, 500, 26)
      g.lineStyle(5, C.gold, 1)
      g.strokeRoundedRect(-380, -250, 760, 500, 26)
      root.add(g)
      root.add(txt(this, 0, -200, `Jour ${n} terminé`, 50, C.goldS, { fontStyle: '700' }).setOrigin(0.5))
      root.add(txt(this, 0, -140, `« ${dayDef(n).titre} »`, 30, '#ffffff').setOrigin(0.5))
      const nextT = n < 18 ? `Demain : jour ${n + 1}. Le refuge vous attend !` : ''
      root.add(txt(this, 0, -30, 'Le journal a été mis à jour.\nVous pouvez continuer à explorer, ramasser des ressources\net chercher les secrets de la vallée.', 24, '#dfe7f0', { align: 'center', lineSpacing: 6 }).setOrigin(0.5))
      root.add(txt(this, 0, 70, Save.get().tester ? 'Mode « sans attendre » : le jour suivant est déjà disponible.' : nextT, 24, C.goldS, { align: 'center' }).setOrigin(0.5))
      const button = (x: number, label: string, cb: () => void, color: number) => this.makeBtn(x, 170, label, cb, color)
      root.add(button(-170, 'Continuer ici', () => (L.destroy(), resolve()), C.teal))
      root.add(button(170, 'Voir la carte', () => (L.destroy(), resolve(), this.leave()), C.red))
      const conf = this.add.particles(W / 2, -10, 'confetti', { x: { min: -W / 2, max: W / 2 }, speedY: { min: 150, max: 300 }, speedX: { min: -80, max: 80 }, rotate: { min: 0, max: 360 }, lifespan: 4000, quantity: 3, frequency: 40, tint: [0xd62828, 0xf4b942, 0x2a9d8f, 0xffffff] })
      L.add(conf, 5)
      this.time.delayedCall(2500, () => conf.stop())
      if (autotest()) this.time.delayedCall(200, () => (L.destroy(), resolve()))
    })
  }

  private makeBtn(x: number, y: number, label: string, cb: () => void, color: number) {
    const w = 300
    const h = 70
    const c = this.add.container(x, y)
    const g = this.add.graphics()
    g.fillStyle(color, 1)
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 18)
    g.lineStyle(4, 0xffffff, 0.9)
    g.strokeRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, 14)
    c.add([g, txt(this, 0, 0, label, 26, '#ffffff').setOrigin(0.5)])
    c.setSize(w, h).setInteractive({ useHandCursor: true })
    c.on('pointerup', () => {
      Sfx.click()
      cb()
    })
    return c
  }

  // ================================================================ établi
  private openWorkbench() {
    return new Promise<void>((resolve) => {
      buildMenu(
        this,
        (u) => void this.build(u).then(resolve),
        () => resolve(),
      )
    })
  }

  private async build(u: Upgrade) {
    if (u.atelier) {
      if (this.lead.who !== 'thibaud') await this.talk('M> Thibaud, à toi l’honneur. Moi je tiens l’échelle.')
      await this.mini('Atelier', { titre: u.nom, diff: u.atelier })
    }
    Save.pay(u.cost)
    await this.hammer()
    // la mission liée est cochée tout de suite, en même temps que la rénovation
    const linked = activeMain().filter((o) => o.build === u.id)
    Save.addUpgrade(u.id)
    linked.forEach((o) => Save.markDone(o.id))
    this.cameras.main.flash(250, 255, 255, 255)
    this.add.particles(1100, 400, 'dust', { speed: { min: 80, max: 260 }, lifespan: 900, quantity: 30, scale: { start: 1, end: 0 }, emitting: false }).setDepth(30).explode(30)
    this.redrawRefuge()
    Sfx.fanfare()
    floatText(this, 1100, 200, `${u.nom} : terminé !`, C.goldS, 34)
    const n = UPGRADES.filter((x) => Save.hasUpgrade(x.id)).length
    if (u.id === 'porte') unlockAchievement(this, 'premier_clou')
    if (n >= 5) unlockAchievement(this, 'cinq_travaux')
    if (n >= UPGRADES.length) unlockAchievement(this, 'chalet')
    await this.talk(this.buildLine(u.id))
    for (const o of linked) await this.complete(o, true)
  }

  private buildLine(id: string) {
    const lines: Record<string, string> = {
      porte: 'M> Une porte qui ferme ! On n’arrête pas le progrès.',
      toit1: 'T> Il reste quelques trous. Pour l’aération.',
      fenetres: 'M> Des vraies fenêtres ! On voit enfin dehors. Et dehors nous voit.',
      cheminee: 'T> Une cheminée en pierre du lac. Elle tirera encore dans cent ans.',
      toit2: 'T> Bardeaux de mélèze, posés à la main. Voilà un toit.',
      volets: 'M> Rouges, avec des cœurs. Je t’avais dit que ce n’était pas négociable.',
      terrasse: 'M> La terrasse ! Ueli va vouloir y installer une statue de lui.',
      facade: 'T> Regarde-moi ces poutres. Anselme serait fier.',
      balcon: 'M> Un balcon sculpté… Tu as gravé nos initiales dans la balustrade ?',
      fontaine: 'T> De l’eau de source. Monsieur Bernard va adorer, malheureusement.',
      enseigne: 'M> « Refuge des Deux-Sapins ». Comme en 1923.',
      lanternes: 'M> Avec les lanternes, on dirait une carte postale.',
      drapeau: 'T> Le drapeau flotte. Le refuge est prêt.',
    }
    return lines[id] ?? 'T> Et voilà le travail.'
  }

  // ================================================================ Ctx (utilisé par les scripts de mission)
  talk(...lines: string[]) {
    return this.dlg.play(parseLines(lines))
  }
  choose(who: string, question: string, options: string[]) {
    return this.dlg.choose((CODES[who] ?? who) as Speaker, question, options)
  }
  async mini(key: MiniKey, params: object): Promise<MiniResult> {
    Save.setFlag(`mg.${key}`, true)
    this.controls.left = this.controls.right = false
    const r = await runMini(this, MINI_KEYS[key], params)
    if (Save.get().stats.falls >= 10) unlockAchievement(this, 'chutes10')
    return r
  }
  reward(r: Partial<Record<Res, number>>) {
    let i = 0
    for (const [k, n] of Object.entries(r) as [Res, number][]) {
      Save.add(k, n)
      this.hud.pulse(k)
      this.time.delayedCall(i * 350, () => floatText(this, this.lead.x, this.lead.y - 150, `+${n} ${k}`, C.goldS, 30))
      i++
    }
    Sfx.pickup()
  }
  async souvenir(id: string, nom: string, texte: string, image = 'souvenir') {
    Save.collect(`souv.${id}`)
    await card(this, { kicker: 'Souvenir ajouté au journal', titre: nom, texte, image, imgScale: image === 'photo_ra' ? 0.9 : undefined, color: 0x8e5a2f })
  }
  async item(id: string, nom: string, texte: string) {
    Save.giveItem(id)
    await card(this, { kicker: 'Nouvel équipement', titre: nom, texte, color: C.teal })
    if (id === 'raquettes' && this.def.id === 'haute') this.slow = 1
  }
  async outfits(ids: string[]) {
    ids.forEach((id) => Save.unlockOutfit(id))
    const noms = ids.map((id) => OUTFITS[id]?.nom ?? id).join(' et ')
    await card(this, {
      kicker: ids.length > 1 ? 'Nouvelles tenues !' : 'Nouvelle tenue !',
      titre: noms,
      texte: 'À enfiler dans la garde-robe du refuge.',
      image: ids.map((id) => `${OUTFITS[id].who}_${id}_idle0`),
      imgScale: 1.2,
      color: C.red,
    })
  }
  ach(id: string) {
    unlockAchievement(this, id)
  }
  async cheer() {
    this.pose(this.th, 'cheer', true)
    this.pose(this.ma, 'cheer', true)
    this.cameras.main.flash(300, 255, 255, 255)
    Sfx.fanfare()
    await this.wait(1600)
    this.pose(this.th, null)
    this.pose(this.ma, null)
  }
  async hammer() {
    const th = this.th
    th.setData('pose', true)
    th.play(anim('thibaud', 'hammer'))
    for (let i = 0; i < 4; i++) {
      Sfx.hammer()
      const d = this.add.image(th.x + (th.flipX ? -50 : 50), th.y + 20, 'dust').setDepth(30)
      this.tweens.add({ targets: d, alpha: 0, y: d.y - 30, duration: 400, onComplete: () => d.destroy() })
      await this.wait(260)
    }
    this.pose(th, null)
  }
  goZone(zone: ZoneId, x?: number) {
    this.cameras.main.fadeOut(350, 15, 29, 51)
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Zone', { zone, x }))
  }
  party() {
    this.cameras.main.fadeOut(1200, 255, 255, 255)
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Party'))
  }
  leave() {
    this.cameras.main.fadeOut(350, 15, 29, 51)
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Map'))
  }
}

export { pendingMain }
