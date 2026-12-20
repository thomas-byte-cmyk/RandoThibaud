import { Save } from './save'
import type { Who } from './constants'

/** clé de texture d'un personnage dans sa tenue actuelle */
export function tex(who: Who, pose: string) {
  return `${who}_${Save.get().outfits[who]}_${pose}`
}
export function anim(who: Who, name: string) {
  return `${who}_${Save.get().outfits[who]}-${name}`
}
