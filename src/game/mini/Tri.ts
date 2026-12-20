import Phaser from 'phaser'
import { C, H, W } from '../constants'
import { MiniScene } from './base'
import { panel, txt } from '../ui'
import { Sfx } from '../audio'
import { tex } from '../look'

export interface TriParams {
  set: keyof typeof SETS
  diff: number
}

export const SETS = {
  grenier: {
    titre: 'Le grand ménage',
    consigne: 'On garde ou on jette ? (Thibaud voudrait tout garder.)',
    bins: ['Garder', 'Jeter'],
    items: [
      ['Vieille lampe à pétrole', 0], ['Chaussette orpheline', 1], ['Pot de confiture de 1987', 1], ['Boîte à outils rouillée', 0],
      ['Calendrier 1994', 1], ['Couverture en laine', 0], ['Fondue fossilisée', 1], ['Coffret en bois sculpté', 0],
      ['Magazine « Ski Mode 1979 »', 1], ['Seau en zinc', 0], ['Pantoufle trouée', 1], ['Corde d’alpinisme', 0],
      ['Lettre de Rosa', 0], ['Nid de souris (occupé)', 1],
    ] as [string, number][],
  },
  admin: {
    titre: 'L’avalanche administrative',
    consigne: 'Maître Zbinden a déposé 40 kg de papiers. Classe-les !',
    bins: ['Urgent', 'À classer', 'Poubelle'],
    items: [
      ['Permis de rénover (formulaire B-12)', 0], ['Formulaire B-12 bis (rose)', 0], ['Publicité « Fondue à volonté »', 2], ['Attestation de non-avalanche', 0],
      ['Facture de 1974 (payée)', 1], ['Conseils de Gaston pour le toit', 2], ['Plan cadastral', 1], ['Demande de tampon pour le tampon', 0],
      ['Coupon « -10 % sur les edelweiss »', 2], ['Assurance du refuge', 1], ['Questionnaire de satisfaction des marmottes', 2], ['Certificat de conformité des volets', 1],
      ['Courrier recommandé (non ouvert)', 0], ['Recette de rösti', 1],
    ] as [string, number][],
  },
  materiel: {
    titre: 'Le tri du matériel',
    consigne: 'Ce qui sert au chantier, aux pierres… ou à rien.',
    bins: ['Bois', 'Pierre', 'Inutile'],
    items: [
      ['Poutre en mélèze', 0], ['Dalle de granit', 2 - 1], ['Bouée canard', 2], ['Planches de sapin', 0], ['Galets du lac', 1],
      ['Chevrons', 0], ['Moellons', 1], ['Trottinette', 2], ['Tasseaux', 0], ['Ardoises', 1], ['Le chapeau de Gaston', 2], ['Bardeaux', 0], ['Gravier', 1],
    ] as [string, number][],
  },
  inspection: {
    titre: 'L’inspection surprise',
    consigne: 'L’inspecteur Kälin note tout. Conforme ou pas ?',
    bins: ['Conforme', 'Pas conforme'],
    items: [
      ['Extincteur à sa place', 0], ['Escalier sans rampe', 1], ['Sortie de secours bloquée par une poutre', 1], ['Trousse de secours complète', 0],
      ['Marmotte dans le four', 1], ['Détecteur de fumée', 0], ['Fondue au-dessus du lit', 1], ['Balcon solide', 0],
      ['Fil électrique en bois (?!)', 1], ['Panneau « Bienvenue »', 0], ['Bouquetin dans la cuisine', 1], ['Rampe en chêne massif', 0],
    ] as [string, number][],
  },
  invites: {
    titre: 'La liste des invités',
    consigne: 'Qui vient à la fête de réouverture ?',
    bins: ['Invité', 'Pas invité', 'Monsieur Bernard'],
    items: [
      ['Mme Rösli', 0], ['Maître Zbinden', 0], ['Le moustique de la cabane', 1], ['Fritz (s’il se rase)', 0], ['Un bouquetin qui bloque l’entrée', 2],
      ['Le club de crossfit des marmottes', 0], ['L’avalanche', 1], ['Le bouquetin le plus pénible des Alpes', 2], ['Ueli et ses skis', 0],
      ['L’inspecteur (pour qu’il voie)', 0], ['La pluie', 1], ['Un truc cornu qui mange les fleurs', 2], ['Gaston (sans ses conseils)', 0], ['Le formulaire B-12', 1],
    ] as [string, number][],
  },
}

export class TriScene extends MiniScene<TriParams> {
  constructor() {
    super('MG_Tri')
  }

  create() {
    const set = SETS[this.params.set]
    this.add.rectangle(0, 0, W, H, 0xc98d55).setOrigin(0)
    const g = this.add.graphics()
    g.lineStyle(3, 0xa86f3c, 1)
    for (let y = 0; y < H; y += 40) g.lineBetween(0, y, W, y)
    this.add.image(110, 700, tex('marion', 'talk')).setOrigin(0.5, 1).setScale(1.4)
    this.intro(`Organisation : ${set.titre}`, `${set.consigne}\nTouche le bon bac (ou flèches ← ↓ →) avant la fin du temps.`, 0x2a9d8f, () => this.start())
  }

  private start() {
    const set = SETS[this.params.set]
    const d = this.params.diff
    const items = Phaser.Utils.Array.Shuffle([...set.items]).slice(0, Math.min(set.items.length, 9 + d))
    const nb = set.bins.length
    const binX = (i: number) => (nb === 2 ? [W / 2 - 260, W / 2 + 260][i] : [W / 2 - 380, W / 2, W / 2 + 380][i])
    const bins = set.bins.map((label, i) => {
      const c = this.add.container(binX(i), 600)
      const bg = this.add.graphics()
      const col = [0x2a9d8f, 0xd62828, 0x3d5a80][i]
      bg.fillStyle(col, 1)
      bg.fillRoundedRect(-160, -70, 320, 140, 20)
      bg.lineStyle(5, 0xffffff, 0.8)
      bg.strokeRoundedRect(-152, -62, 304, 124, 16)
      c.add(bg)
      c.add(txt(this, 0, 0, label, 30, '#ffffff', { fontStyle: '700', align: 'center', wordWrap: { width: 290 } }).setOrigin(0.5))
      c.add(txt(this, 0, 50, ['←', nb === 2 ? '→' : '↓', '→'][i], 20, '#ffffff').setOrigin(0.5))
      c.setSize(320, 140).setInteractive({ useHandCursor: true })
      c.on('pointerup', () => answer(i))
      return c
    })
    const counter = txt(this, W - 40, 30, '', 26, '#ffffff', { stroke: '#5a2e1a', strokeThickness: 6 }).setOrigin(1, 0)
    const card = this.add.container(W / 2, 270)
    const cg = panel(this, -330, -110, 660, 220, C.cream)
    const ct = txt(this, 0, -10, '', 34, C.inkS, { align: 'center', wordWrap: { width: 600 }, fontStyle: '600' }).setOrigin(0.5)
    const timer = this.add.graphics()
    card.add([cg, ct, timer])
    let idx = 0
    let good = 0
    let pts = 0
    let elapsed = 0
    let locked = false
    const limit = Math.max(1700, 5200 - d * 650)
    const show = () => {
      ct.setText(items[idx][0])
      elapsed = 0
      locked = false
      counter.setText(`${idx + 1} / ${items.length}   Bien rangés : ${good}`)
      card.setScale(0.8).setAlpha(0)
      this.tweens.add({ targets: card, scale: 1, alpha: 1, duration: 150 })
    }
    const answer = (b: number) => {
      if (locked || idx >= items.length) return
      locked = true
      const ok = items[idx][1] === b
      if (ok) {
        good++
        pts += 10 + Math.round((1 - elapsed / limit) * 10)
        Sfx.pickup()
      } else Sfx.wrong()
      const target = b >= 0 ? bins[b] : null
      this.tweens.add({
        targets: card,
        x: target ? target.x : W / 2,
        y: target ? 560 : 420,
        scale: 0.3,
        alpha: 0,
        duration: 220,
        onComplete: () => {
          card.setPosition(W / 2, 270)
          if (!ok && b >= 0) bins[b].setScale(0.95)
          this.time.delayedCall(80, () => bins.forEach((x) => x.setScale(1)))
          idx++
          if (idx >= items.length) end()
          else show()
        },
      })
    }
    const onKey = (e: KeyboardEvent) => {
      const map: Record<string, number> = nb === 2 ? { ArrowLeft: 0, ArrowRight: 1 } : { ArrowLeft: 0, ArrowDown: 1, ArrowRight: 2 }
      if (e.code in map) answer(map[e.code])
    }
    this.input.keyboard?.on('keydown', onKey)
    const tick = (_: number, dt: number) => {
      if (locked) return
      elapsed += dt
      timer.clear()
      timer.fillStyle(0x1d2a3a, 0.2)
      timer.fillRoundedRect(-300, 70, 600, 14, 7)
      timer.fillStyle(elapsed > limit * 0.7 ? 0xd62828 : 0x2a9d8f, 1)
      timer.fillRoundedRect(-300, 70, Math.max(14, 600 * (1 - elapsed / limit)), 14, 7)
      if (elapsed >= limit) answer(-1)
    }
    this.events.on('update', tick)
    const end = () => {
      this.events.off('update', tick)
      this.input.keyboard?.off('keydown', onKey)
      const ratio = good / items.length
      const stars = ratio >= 0.9 ? 3 : ratio >= 0.65 ? 2 : 1
      const com = ['Il reste un peu de bazar… mais c’est un bazar organisé.', 'Bien rangé. Le classeur est content.', 'Tout est à sa place. Même Maître Zbinden est ému.']
      this.finish(pts, stars, com[stars - 1])
    }
    show()
  }
}
