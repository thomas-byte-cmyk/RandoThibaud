import Phaser from 'phaser'
import { buildCharacters } from '../art/characters'
import { buildProps, buildTiles } from '../art/props'
import { buildItems } from '../art/items'
import { buildBackgrounds } from '../art/backgrounds'
import { buildNpcs } from '../art/npcs'
import { buildProps2 } from '../art/props2'
import { FONT, H, W } from '../constants'
import { Save } from '../save'

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot')
  }
  create() {
    const t = this.add.text(W / 2, H / 2, 'On chauffe le refuge…', { fontFamily: FONT, fontSize: '32px', color: '#ffffff' }).setOrigin(0.5)
    // ?testeur=1 dans l'adresse : enchaîner les jours sans attendre le lendemain
    try {
      const q = new URLSearchParams(window.location.search)
      if (q.has('testeur')) {
        Save.get().tester = q.get('testeur') !== '0'
        Save.changed()
      }
    } catch {
      /* rien */
    }
    const go = () => {
      buildBackgrounds(this)
      buildCharacters(this)
      buildProps(this)
      buildTiles(this)
      buildItems(this)
      buildProps2(this)
      buildNpcs(this)
      t.destroy()
      this.scene.start('Title')
    }
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts
    if (fonts?.load) {
      Promise.all([fonts.load('600 32px Fredoka'), fonts.load('500 32px Fredoka'), fonts.load('700 32px Fredoka')])
        .catch(() => undefined)
        .then(() => this.time.delayedCall(50, go))
    } else go()
  }
}
