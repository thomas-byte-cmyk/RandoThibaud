import Phaser from 'phaser'
import { W, H } from './constants'
import { BootScene } from './scenes/BootScene'
import { TitleScene } from './scenes/TitleScene'
import { MapScene } from './scenes/MapScene'
import { ZoneScene } from './scenes/ZoneScene'
import { JournalScene } from './scenes/JournalScene'
import { PartyScene } from './scenes/PartyScene'
import { AtelierScene } from './mini/Atelier'
import { SurveillanceScene } from './mini/Surveillance'
import { TriScene } from './mini/Tri'
import { PlansScene } from './mini/Plans'
import { CodeScene } from './mini/Code'
import { SkiMini } from './mini/Ski'
import { Save } from './save'
import { DAYS, SIDES } from './story/days'
import { UPGRADES } from './story/upgrades'

export function createGame(parent: HTMLElement) {
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: W,
    height: H,
    backgroundColor: '#0f1d33',
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 1400 }, debug: false } },
    input: { activePointers: 4 },
    render: { antialias: true, roundPixels: false },
    scene: [BootScene, TitleScene, MapScene, ZoneScene, JournalScene, PartyScene, AtelierScene, SurveillanceScene, TriScene, PlansScene, CodeScene, SkiMini],
  })
  // accès de test (console du navigateur)
  Object.assign(window, { __game: game, __story: { Save, DAYS, SIDES, UPGRADES } })
  return game
}
