import type { Who } from '../constants'
import type { Res } from '../save'
import type { MiniResult } from '../mini/base'
import type { ZoneId } from './zones'

export type MiniKey = 'Atelier' | 'Surveillance' | 'Tri' | 'Plans' | 'Code' | 'Ski'

/** Ce qu'un script de mission peut faire (implémenté par la scène de zone) */
export interface Ctx {
  /** répliques au format « T> texte » (T Thibaud, M Marion, N narration, B bouquetin, K Kevin, MM marmotte, R Rosa, Z Zbinden, G Gaston, RO Rösli, F Fritz, U Ueli, KA Kälin, L Lina, V1/V2 villageois) */
  talk(...lines: string[]): Promise<void>
  choose(who: string, question: string, options: string[]): Promise<number>
  mini(key: MiniKey, params: object): Promise<MiniResult>
  reward(r: Partial<Record<Res, number>>): void
  souvenir(id: string, nom: string, texte: string, image?: string): Promise<void>
  item(id: string, nom: string, texte: string): Promise<void>
  outfits(ids: string[]): Promise<void>
  ach(id: string): void
  wait(ms: number): Promise<void>
  cheer(): Promise<void>
  hammer(): Promise<void>
  goZone(zone: ZoneId, x?: number): void
  party(): void
}

export interface Obj {
  id: string
  zone: ZoneId
  spot: string
  text: string
  npc?: string // personnage présent à cet endroit (id de NPCS, ou 'kevin', 'bernard')
  who?: Who
  need?: string[]
  build?: string // amélioration à construire à l'établi
  gather?: { kind: Res; n: number }
  run?: (c: Ctx) => Promise<boolean | void> // false = pas encore réussi
  // quêtes secondaires
  side?: boolean
  from?: number
}

export interface DayDef {
  n: number
  titre: string
  intro: string[]
  objs: Obj[]
  outro: string[]
  journal: string
}
