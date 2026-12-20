import Phaser from 'phaser'
import { C, H, W } from '../constants'
import { Save } from '../save'
import { button, panel, txt } from '../ui'
import { Sfx } from '../audio'
import { ACHIEVEMENTS } from '../story/achievements'
import { GASTON } from '../story/days'
import { ZONES, ZONE_ORDER, EDEL_TOTAL, PANO_TOTAL, type ZoneId } from '../story/zones'
import { UPGRADES } from '../story/upgrades'
import { OUTFITS } from '../art/characters'
import { runMini } from '../mini/base'
import { card, confirm } from './overlays'
import { PERSO } from '../config'

const SOUVENIRS: [string, string, string, string?][] = [
  ['gravure', 'La poutre gravée', '« A + R — 1923 », gravé dans la grande poutre du grenier.'],
  ['plan1', 'Fragment de plan n°1', 'Trouvé dans un mélèze creux. Signé « Anselme ».', 'plan'],
  ['plan2', 'Fragment de plan n°2', 'Caché derrière la cascade du lac.', 'plan'],
  ['plan_facade', 'Le plan de la façade', '« Anselme Brügger, charpentier, 1923 ». Pour Rosa, secrétaire de la commune.', 'plan'],
  ['photo', 'La photo de 1923', 'Rosa & Anselme, inauguration du refuge, été 1923.', 'photo_ra'],
  ['mot_cairn', 'Le mot du cairn', '« Le dernier morceau du plan est chez ton pire conseiller. — A. »'],
  ['skis_anselme', 'Les skis d’Anselme', 'Des skis en frêne gravés « pour Rosa ». Ueli les gardait depuis 1987.'],
  ['journal_rosa', 'Le journal de Rosa', '« Un refuge, ce n’est pas des murs : c’est des gens qui rient dedans. »'],
  ['plan4', 'Fragment de plan n°4', 'Il calait la table de Gaston depuis cinquante ans.', 'plan'],
  ['carte', 'La carte du sommet', 'Le chemin secret vers le sommet sans nom.', 'plan'],
  ['lettre', 'La lettre de Rosa et Anselme', '« Montez souvent. Riez fort. »'],
  ['enseigne_vieille', 'L’enseigne d’origine', '« Refuge des Deux-Sapins, 1923 ».'],
]

const ITEMS: [string, string][] = [
  ['jumelles', 'Jumelles d’Anselme'],
  ['skis', 'Skis de 1974'],
  ['raquettes', 'Raquettes en frêne'],
  ['frontale', 'Lampes frontales'],
  ['cor', 'Cor des Alpes'],
]

const MINIS: [string, string, string, object][] = [
  ['Atelier', 'Charpenterie', 'MG_Atelier', { titre: 'Entraînement à l’établi', diff: 3 }],
  ['Surveillance', 'WOD des marmottes', 'MG_Surveillance', { titre: 'Le WOD des marmottes', diff: 3, lieu: 'prairie' }],
  ['Tri', 'Grand tri', 'MG_Tri', { set: 'grenier', diff: 2 }],
  ['Plans', 'Plans d’Anselme', 'MG_Plans', { plan: 'coupe', diff: 3 }],
  ['Code', 'Cadenas', 'MG_Code', { titre: 'Le cadenas d’Ueli', indice: 'Le nombre de victoires d’Ueli à la Coupe Ueli… avant votre arrivée, puis encore une fois.', code: '1111', aide: 'Onze victoires. Il le répète assez souvent : 11, puis 11.' }],
  ['Ski', 'Ski', 'MG_Ski', { titre: 'Descente libre', diff: 3, rival: true }],
]

type Tab = 'histoire' | 'souvenirs' | 'collection' | 'succes' | 'gaston' | 'jeux' | 'options'
const TABS: [Tab, string][] = [
  ['histoire', 'Histoire'],
  ['souvenirs', 'Souvenirs'],
  ['collection', 'Collection'],
  ['succes', 'Succès'],
  ['gaston', 'Gaston'],
  ['jeux', 'Mini-jeux'],
  ['options', 'Options'],
]

export class JournalScene extends Phaser.Scene {
  private back?: { zone: ZoneId; x: number }
  private tab: Tab = 'histoire'
  private page = 0
  private content: Phaser.GameObjects.GameObject[] = []
  private tabBtns: Phaser.GameObjects.Container[] = []
  constructor() {
    super('Journal')
  }
  init(d: { back?: { zone: ZoneId; x: number } }) {
    this.back = d.back
    this.page = 0
    this.tab = 'histoire'
  }
  create() {
    this.cameras.main.fadeIn(300, 15, 29, 51)
    this.add.rectangle(0, 0, W, H, 0x3b2a1e).setOrigin(0)
    panel(this, 20, 16, W - 40, H - 32, 0xfaf0dc)
    this.tabBtns = TABS.map(([id, nom], i) => {
      const b = button(this, 100 + i * 165, 58, nom, () => {
        this.tab = id
        this.page = 0
        this.render()
      }, { w: 156, h: 54, size: 20, color: C.ink })
      return b
    })
    button(this, W - 130, H - 56, 'Retour', () => {
      if (this.back) this.scene.start('Zone', this.back)
      else this.scene.start('Map')
    }, { w: 200, h: 60, size: 24, color: C.red })
    this.render()
  }

  private clear() {
    this.content.forEach((c) => c.destroy())
    this.content = []
  }
  private put<T extends Phaser.GameObjects.GameObject>(o: T) {
    this.content.push(o)
    return o
  }
  private title(s: string) {
    this.put(txt(this, 60, 110, s, 34, C.redS, { fontStyle: '700' }))
  }
  private pager(total: number, per: number) {
    const pages = Math.max(1, Math.ceil(total / per))
    if (pages <= 1) return
    this.put(txt(this, W / 2, H - 56, `${this.page + 1} / ${pages}`, 22, '#6b6b6b').setOrigin(0.5))
    if (this.page > 0) this.put(button(this, W / 2 - 130, H - 56, '◀', () => (this.page--, this.render()), { w: 90, h: 56, color: C.teal }))
    if (this.page < pages - 1) this.put(button(this, W / 2 + 130, H - 56, '▶', () => (this.page++, this.render()), { w: 90, h: 56, color: C.teal }))
  }

  private render() {
    this.clear()
    this.tabBtns.forEach((b, i) => b.setAlpha(TABS[i][0] === this.tab ? 1 : 0.55))
    const s = Save.get()
    switch (this.tab) {
      case 'histoire': {
        this.title('Le journal du refuge')
        const entries = s.journal
        if (!entries.length) {
          this.put(txt(this, 60, 180, 'Les pages sont encore blanches.\nChaque jour terminé y ajoute un chapitre.', 26, C.inkS, { lineSpacing: 6 }))
          break
        }
        const per = 3
        entries.slice(this.page * per, this.page * per + per).forEach((e, i) => {
          const y = 170 + i * 150
          this.put(txt(this, 60, y, `Jour ${e.day} — ${e.titre}`, 26, '#8e5a2f', { fontStyle: '700' }))
          this.put(txt(this, 60, y + 36, e.texte, 21, C.inkS, { wordWrap: { width: W - 140 }, lineSpacing: 3 }))
        })
        this.pager(entries.length, per)
        break
      }
      case 'souvenirs': {
        this.title(`Souvenirs de Rosa et Anselme (${SOUVENIRS.filter(([id]) => Save.has(`souv.${id}`)).length}/${SOUVENIRS.length})`)
        SOUVENIRS.forEach(([id, nom, texte, img], i) => {
          const got = Save.has(`souv.${id}`)
          const x = 140 + (i % 6) * 200
          const y = 230 + Math.floor(i / 6) * 200
          const g = this.put(this.add.graphics())
          g.fillStyle(got ? 0xffffff : 0xe8dcc6, 1)
          g.fillRoundedRect(x - 85, y - 70, 170, 170, 16)
          g.lineStyle(3, got ? 0x8e5a2f : 0xc8b8a0, 1)
          g.strokeRoundedRect(x - 85, y - 70, 170, 170, 16)
          const im = this.put(this.add.image(x, y, img ?? 'souvenir'))
          im.setScale(Math.min(1.6, 90 / Math.max(im.width, im.height)))
          if (!got) im.setTintFill(0xb8ad9a)
          this.put(txt(this, x, y + 70, got ? nom : '???', 17, C.inkS, { align: 'center', wordWrap: { width: 160 } }).setOrigin(0.5))
          if (got) {
            const z = this.put(this.add.zone(x, y + 15, 170, 170).setInteractive({ useHandCursor: true }))
            z.on('pointerup', () => void card(this, { kicker: 'Souvenir', titre: nom, texte, image: img ?? 'souvenir', imgScale: img === 'photo_ra' ? 0.9 : undefined, color: 0x8e5a2f }))
          }
        })
        break
      }
      case 'collection': {
        this.title('Collection')
        const edel = s.collected.filter((c) => c.startsWith('edel.')).length
        const pano = s.collected.filter((c) => c.startsWith('pano.')).length
        const lines: string[] = [
          `Edelweiss : ${edel} / ${EDEL_TOTAL}`,
          `Panoramas : ${pano} / ${PANO_TOTAL}`,
          `Travaux du refuge : ${UPGRADES.filter((u) => Save.hasUpgrade(u.id)).length} / ${UPGRADES.length}`,
          `Tenues : ${s.unlockedOutfits.length} / ${Object.keys(OUTFITS).length}`,
          `Conseils de Gaston : ${s.collected.filter((c) => c.startsWith('gaston.')).length} / ${GASTON.length}`,
          `Blocages par Monsieur Bernard : ${s.stats.bernard}`,
          `Chutes à ski : ${s.stats.falls}`,
        ]
        lines.forEach((l, i) => this.put(txt(this, 60, 170 + i * 44, l, 25, C.inkS)))
        this.put(txt(this, 660, 170, 'Edelweiss par zone', 24, '#8e5a2f', { fontStyle: '700' }))
        ZONE_ORDER.filter((z) => ZONES[z].edel.length).forEach((z, i) => {
          const n = ZONES[z].edel.filter((_, k) => Save.has(`edel.${z}.${k}`)).length
          const p = Save.has(`pano.${z}`) ? ' · panorama ✓' : ''
          this.put(txt(this, 660, 210 + i * 34, `${ZONES[z].nom} : ${n}/${ZONES[z].edel.length}${p}`, 20, C.inkS))
        })
        this.put(txt(this, 60, 500, 'Équipement', 24, '#8e5a2f', { fontStyle: '700' }))
        this.put(txt(this, 60, 536, ITEMS.map(([id, nom]) => (Save.hasItem(id) ? nom : '???')).join('  ·  '), 20, C.inkS, { wordWrap: { width: 560 } }))
        break
      }
      case 'succes': {
        const got = ACHIEVEMENTS.filter((a) => s.achievements.includes(a.id)).length
        this.title(`Succès (${got}/${ACHIEVEMENTS.length})`)
        const per = 8
        ACHIEVEMENTS.slice(this.page * per, this.page * per + per).forEach((a, i) => {
          const ok = s.achievements.includes(a.id)
          const x = 60 + (i % 2) * 590
          const y = 165 + Math.floor(i / 2) * 105
          const g = this.put(this.add.graphics())
          g.fillStyle(ok ? 0xfff0c8 : 0xece3d2, 1)
          g.fillRoundedRect(x, y, 570, 92, 14)
          g.fillStyle(ok ? C.gold : 0xc8c0b0, 1)
          g.fillCircle(x + 46, y + 46, 30)
          this.put(txt(this, x + 46, y + 46, ok ? '★' : '?', 30, '#ffffff', { fontStyle: '700' }).setOrigin(0.5))
          this.put(txt(this, x + 90, y + 12, ok ? a.titre : '???', 23, C.inkS, { fontStyle: '700', wordWrap: { width: 460 } }))
          this.put(txt(this, x + 90, y + 46, a.desc, 17, '#555555', { wordWrap: { width: 460 } }))
        })
        this.pager(ACHIEVEMENTS.length, per)
        break
      }
      case 'gaston': {
        this.title('Les conseils de Gaston (à ne jamais suivre)')
        const heard = GASTON.map((g, i) => [g, i] as const).filter(([, i]) => Save.has(`gaston.${i}`))
        if (!heard.length) {
          this.put(txt(this, 60, 180, 'Gaston habite à Bärgdorf. Il a un conseil par jour.\nUn mauvais conseil par jour.', 26, C.inkS, { lineSpacing: 6 }))
          break
        }
        const per = 7
        heard.slice(this.page * per, this.page * per + per).forEach(([g, i], k) => {
          this.put(txt(this, 60, 170 + k * 62, `n°${i + 1}`, 22, '#6a994e', { fontStyle: '700' }))
          this.put(txt(this, 140, 170 + k * 62, `« ${g} »`, 21, C.inkS, { wordWrap: { width: W - 220 } }))
        })
        this.pager(heard.length, per)
        break
      }
      case 'jeux': {
        this.title('Rejouer aux mini-jeux')
        this.put(txt(this, 60, 160, 'Pour s’entraîner (ou battre son record). Ils se débloquent pendant l’histoire.', 21, '#555555'))
        MINIS.forEach(([k, nom, key, params], i) => {
          const open = !!Save.flag(`mg.${k}`) || Save.get().day > 18
          const x = 250 + (i % 3) * 390
          const y = 290 + Math.floor(i / 3) * 140
          this.put(
            button(this, x, y, open ? nom : '???', () => {
              if (!open) return Sfx.wrong()
              void runMini(this, key, params)
            }, { w: 340, h: 90, size: 28, color: open ? [C.teal, C.red, 0x3d5a80][i % 3] : 0x9a8f80 }),
          )
        })
        break
      }
      case 'options': {
        this.title('Options')
        const t = s.tester
        this.put(txt(this, 60, 175, 'Enchaîner les jours sans attendre le lendemain', 24, C.inkS, { fontStyle: '700' }))
        this.put(txt(this, 60, 210, 'Normalement, un nouveau jour de l’histoire se débloque chaque jour. Activez ceci pour jouer plusieurs jours d’affilée.', 19, '#555555', { wordWrap: { width: 760 } }))
        this.put(
          button(this, 1010, 200, t ? 'Activé' : 'Désactivé', () => {
            Save.get().tester = !t
            Save.changed()
            this.render()
          }, { w: 220, h: 60, size: 22, color: t ? C.teal : 0x9a8f80 }),
        )
        this.put(txt(this, 60, 290, 'Son', 24, C.inkS, { fontStyle: '700' }))
        const snd = this.put(
          button(this, 1010, 300, Sfx.isMuted() ? 'Coupé' : 'Activé', () => {
            Sfx.toggle()
            this.render()
          }, { w: 220, h: 60, size: 22, color: Sfx.isMuted() ? 0x9a8f80 : C.teal }),
        )
        void snd
        this.put(txt(this, 60, 380, 'Recommencer l’aventure depuis le début', 24, C.inkS, { fontStyle: '700' }))
        this.put(
          button(this, 1010, 390, 'Effacer', async () => {
            if (await confirm(this, 'Effacer toute la progression ?\nC’est définitif.', 'Effacer', 'Annuler')) {
              Save.reset()
              this.scene.start('Title')
            }
          }, { w: 220, h: 60, size: 22, color: C.red }),
        )
        this.put(txt(this, 60, 480, `« Les Alpes n’ont qu’à bien se tenir ! »\nUn jeu offert à Thibaud et Marion. ${PERSO.signature}\nTout est dessiné par le code, aucune donnée ne quitte ce téléphone (sauvegarde locale).`, 19, '#6b6b6b', { lineSpacing: 6 }))
        break
      }
    }
  }
}
