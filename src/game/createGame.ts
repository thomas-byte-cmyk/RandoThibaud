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
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, fullscreenTarget: parent },
    physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 1400 }, debug: false } },
    input: { activePointers: 4 },
    render: { antialias: true, roundPixels: false },
    // Le temps du jeu suit le temps réel même si le téléphone n'affiche que 20-30 images/s
    // (par défaut Phaser ralentit tout quand les images/s baissent ou que la fenêtre n'a pas le focus).
    fps: { panicMax: 0, min: 10 },
    scene: [BootScene, TitleScene, MapScene, ZoneScene, JournalScene, PartyScene, AtelierScene, SurveillanceScene, TriScene, PlansScene, CodeScene, SkiMini],
  })
  // Dans une iframe (aperçu Claude, appli mobile) la fenêtre n'a souvent pas le « focus » :
  // Phaser passait alors le jeu au ralenti. On ignore cette perte de focus.
  game.loop.blur = () => undefined
  // accès de test (console du navigateur)
  Object.assign(window, { __game: game, __story: { Save, DAYS, SIDES, UPGRADES } })
  return game
}
