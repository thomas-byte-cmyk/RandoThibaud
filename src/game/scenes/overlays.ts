import Phaser from 'phaser'
import { C, H, W, type Who } from '../constants'
import { button, panel, pinToScreen, txt } from '../ui'
import { Save } from '../save'
import { Sfx } from '../audio'
import { OUTFITS } from '../art/characters'
import { UPGRADES, type Upgrade } from '../story/upgrades'
import { effDay } from '../story/progress'
import { unlockAchievement } from '../ui'

const D = 2500

type GO = Phaser.GameObjects.GameObject & { setScrollFactor?: (x: number) => unknown; setDepth?: (d: number) => unknown }

/** petit gestionnaire d'objets fixés à l'écran, détruits ensemble */
export class Layer {
  items: GO[] = []
  scene: Phaser.Scene
  depth: number
  constructor(scene: Phaser.Scene, depth = D) {
    this.scene = scene
    this.depth = depth
  }
  add<T extends GO>(o: T, dz = 0): T {
    pinToScreen(o)
    o.setDepth?.(this.depth + dz)
    this.items.push(o)
    // les éléments ajoutés plus tard dans un conteneur doivent aussi rester fixés à l'écran
    this.scene.events.once('preupdate', () => pinToScreen(o))
    return o
  }
  shade(alpha = 0.6) {
    return this.add(this.scene.add.rectangle(0, 0, W, H, 0x0f1d33, alpha).setOrigin(0).setInteractive())
  }
  destroy() {
    this.items.forEach((i) => i.destroy())
    this.items = []
  }
}

/** carte de récompense / découverte (souvenir, objet, tenue, panorama) */
export function card(scene: Phaser.Scene, o: { kicker: string; titre: string; texte: string; image?: string | string[]; imgScale?: number; color?: number }): Promise<void> {
  return new Promise((resolve) => {
    Sfx.success()
    const L = new Layer(scene, D + 200)
    const shade = L.shade(0.65)
    const root = L.add(scene.add.container(W / 2, H / 2), 1)
    root.add(panel(scene, -360, -250, 720, 500))
    root.add(txt(scene, 0, -210, o.kicker, 22, Phaser.Display.Color.IntegerToColor(o.color ?? C.teal).rgba, { fontStyle: '700' }).setOrigin(0.5))
    root.add(txt(scene, 0, -170, o.titre, 36, C.inkS, { fontStyle: '700', align: 'center', wordWrap: { width: 640 } }).setOrigin(0.5))
    const imgs = o.image ? (Array.isArray(o.image) ? o.image : [o.image]) : []
    imgs.forEach((k, i) => {
      const glow = scene.add.image((i - (imgs.length - 1) / 2) * 170, -30, 'spark').setScale(4).setAlpha(0.35)
      scene.tweens.add({ targets: glow, angle: 360, repeat: -1, duration: 6000 })
      const im = scene.add.image((i - (imgs.length - 1) / 2) * 170, -30, k)
      const s = o.imgScale ?? Math.min(2.2, 170 / Math.max(im.width, im.height))
      im.setScale(0)
      scene.tweens.add({ targets: im, scale: s, duration: 400, ease: 'Back.easeOut' })
      root.add([glow, im])
    })
    root.add(txt(scene, 0, imgs.length ? 110 : -20, o.texte, 24, C.inkS, { align: 'center', wordWrap: { width: 620 }, lineSpacing: 4 }).setOrigin(0.5))
    root.add(
      button(scene, 0, 190, 'Super !', () => close(), { w: 240, h: 64, color: o.color ?? C.teal }),
    )
    pinToScreen(root)
    root.setScale(0.8)
    scene.tweens.add({ targets: root, scale: 1, duration: 250, ease: 'Back.easeOut' })
    // toucher n'importe où ferme aussi la carte (après un court instant, pour qu'on ait le temps de la lire)
    let closed = false
    const close = () => {
      if (closed) return
      closed = true
      L.destroy()
      resolve()
    }
    scene.time.delayedCall(600, () => shade.once('pointerup', close))
    if (autotest()) scene.time.delayedCall(150, () => close())
  })
}

/** mode de test automatique (les cartes se ferment seules) */
export const autotest = () => !!(window as unknown as { __autotest?: boolean }).__autotest

/** petite question oui / non */
export function confirm(scene: Phaser.Scene, question: string, yes = 'Oui', no = 'Non'): Promise<boolean> {
  return new Promise((resolve) => {
    const L = new Layer(scene, D + 300)
    L.shade(0.55)
    L.add(panel(scene, W / 2 - 330, H / 2 - 160, 660, 320), 1)
    L.add(txt(scene, W / 2, H / 2 - 70, question, 28, C.inkS, { align: 'center', wordWrap: { width: 580 } }).setOrigin(0.5), 2)
    L.add(button(scene, W / 2 - 150, H / 2 + 80, yes, () => (L.destroy(), resolve(true)), { w: 250, color: C.teal }), 2)
    L.add(button(scene, W / 2 + 150, H / 2 + 80, no, () => (L.destroy(), resolve(false)), { w: 250, color: C.red }), 2)
  })
}

const RES_ICON: Record<string, string> = { bois: 'ico_bois', pierre: 'ico_pierre', aide: 'ico_aide' }
const RES_NOM: Record<string, string> = { bois: 'bois', pierre: 'pierre', aide: 'aide' }

/** l'établi : liste des améliorations disponibles */
export function buildMenu(scene: Phaser.Scene, onPick: (u: Upgrade) => void, onClose: () => void) {
  const L = new Layer(scene)
  L.shade(0.6)
  L.add(panel(scene, 90, 50, W - 180, H - 100), 1)
  L.add(txt(scene, W / 2, 95, 'L’établi de Thibaud', 38, C.inkS, { fontStyle: '700' }).setOrigin(0.5), 2)
  const r = Save.get().res
  L.add(txt(scene, W / 2, 138, `Vous avez : ${r.bois} bois · ${r.pierre} pierre · ${r.aide} aide`, 22, '#555555').setOrigin(0.5), 2)
  const day = effDay()
  const list = UPGRADES.filter((u) => u.day <= day && !Save.hasUpgrade(u.id))
  const doneN = UPGRADES.filter((u) => Save.hasUpgrade(u.id)).length
  if (!list.length) {
    L.add(
      txt(scene, W / 2, 330, doneN === UPGRADES.length ? 'Le refuge est terminé.\nIl est magnifique.' : 'Rien à construire pour l’instant.\nDe nouveaux chantiers arriveront avec l’histoire.', 28, C.inkS, { align: 'center' }).setOrigin(0.5),
      2,
    )
  }
  list.slice(0, 4).forEach((u, i) => {
    const y = 200 + i * 100
    const ok = Save.canPay(u.cost)
    const g = scene.add.graphics()
    g.fillStyle(ok ? 0xe9f5ec : 0xf4eadf, 1)
    g.fillRoundedRect(130, y, W - 260, 88, 16)
    g.lineStyle(3, ok ? C.teal : 0xc8b8a0, 1)
    g.strokeRoundedRect(130, y, W - 260, 88, 16)
    L.add(g, 2)
    L.add(txt(scene, 155, y + 10, u.nom, 28, C.inkS, { fontStyle: '700' }), 3)
    L.add(txt(scene, 155, y + 48, u.desc, 20, '#555555', { wordWrap: { width: 560 } }), 3)
    let cx = 760
    for (const [k, n] of Object.entries(u.cost)) {
      L.add(scene.add.image(cx, y + 44, RES_ICON[k]).setScale(1.2), 3)
      const have = r[k as keyof typeof r] >= (n ?? 0)
      L.add(txt(scene, cx + 22, y + 30, `${n}`, 26, have ? '#2a7d44' : '#c8382c', { fontStyle: '700' }), 3)
      cx += 80
    }
    L.add(
      button(scene, W - 230, y + 44, ok ? 'Construire' : 'Il manque…', () => {
        if (!ok) {
          const miss = Object.entries(u.cost)
            .filter(([k, n]) => r[k as keyof typeof r] < (n ?? 0))
            .map(([k, n]) => `${(n ?? 0) - r[k as keyof typeof r]} ${RES_NOM[k]}`)
            .join(', ')
          Sfx.wrong()
          hint.setText(`Il manque ${miss}. Le bois est dans la forêt et à la scierie, la pierre au lac et en montagne, l’aide se gagne au village et en rendant service.`)
          return
        }
        L.destroy()
        onPick(u)
      }, { w: 190, h: 60, size: 22, color: ok ? C.teal : 0x9a8f80 }),
      3,
    )
  })
  const hint = L.add(txt(scene, W / 2, H - 125, '', 20, '#c8382c', { align: 'center', wordWrap: { width: W - 300 } }).setOrigin(0.5), 3)
  L.add(button(scene, W / 2, H - 80, 'Fermer', () => (L.destroy(), onClose()), { w: 220, h: 56, size: 24, color: C.ink }), 3)
}

/** la garde-robe : choisir les tenues débloquées */
export function wardrobe(scene: Phaser.Scene, onClose: () => void) {
  const L = new Layer(scene)
  L.shade(0.6)
  L.add(panel(scene, 70, 40, W - 140, H - 80), 1)
  L.add(txt(scene, W / 2, 85, 'La garde-robe', 38, C.inkS, { fontStyle: '700' }).setOrigin(0.5), 2)
  const rows: [Who, string][] = [
    ['thibaud', 'Thibaud'],
    ['marion', 'Marion'],
  ]
  const dyn: GO[] = []
  const draw = () => {
    dyn.forEach((d) => d.destroy())
    dyn.length = 0
    rows.forEach(([who, nom], ri) => {
      const y = 135 + ri * 232
      const t = txt(scene, 100, y + 95, nom, 26, ri ? '#2a9d8f' : '#c8382c', { fontStyle: '700' }).setOrigin(0.5).setAngle(-90)
      dyn.push(L.add(t, 2))
      const outfits = Object.entries(OUTFITS).filter(([, o]) => o.who === who)
      outfits.forEach(([id, o], i) => {
        const x = 220 + i * 210
        const unlocked = Save.get().unlockedOutfits.includes(id)
        const cur = Save.get().outfits[who] === id
        const g = scene.add.graphics()
        g.fillStyle(cur ? 0xfff0c8 : 0xffffff, 1)
        g.fillRoundedRect(x - 95, y - 10, 190, 215, 18)
        g.lineStyle(cur ? 5 : 3, cur ? C.gold : 0xc8b8a0, 1)
        g.strokeRoundedRect(x - 95, y - 10, 190, 215, 18)
        dyn.push(L.add(g, 2))
        const im = scene.add.image(x, y + 95, `${who}_${id}_idle0`).setScale(1.1)
        if (!unlocked) im.setTintFill(0x9aa3ad)
        dyn.push(L.add(im, 3))
        dyn.push(L.add(txt(scene, x, y + 184, unlocked ? o.nom : '???', 19, C.inkS, { align: 'center', wordWrap: { width: 190 } }).setOrigin(0.5), 3))
        if (unlocked) {
          const z = scene.add.zone(x, y + 95, 190, 215).setInteractive({ useHandCursor: true })
          z.on('pointerup', () => {
            Save.get().outfits[who] = id
            Save.changed()
            Sfx.click()
            unlockAchievement(scene, 'defile')
            draw()
          })
          dyn.push(L.add(z, 4))
        }
      })
    })
  }
  draw()
  L.add(txt(scene, W / 2, H - 112, 'Touchez une tenue pour l’enfiler. Les tenues « ??? » se débloquent pendant l’aventure.', 20, '#555555').setOrigin(0.5), 2)
  L.add(button(scene, W / 2, H - 75, 'Fermer', () => {
    dyn.forEach((d) => d.destroy())
    L.destroy()
    onClose()
  }, { w: 220, h: 56, size: 24, color: C.ink }), 3)
}
