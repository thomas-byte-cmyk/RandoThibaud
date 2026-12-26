import { Save, today } from '../save'
import { DAYS, SIDES } from './days'
import type { Obj } from './types'
import { ZONES, type ZoneId } from './zones'

export const LAST_DAY = 18

/** l'histoire est terminée : exploration libre */
export const finished = () => Save.get().day > LAST_DAY

/** le jour courant peut-il être joué maintenant ? (un jour d'histoire par jour réel) */
export function dayAvailable() {
  const s = Save.get()
  if (s.day > LAST_DAY) return false
  return s.tester || s.lastDoneDate !== today()
}

/** jour « effectif » pour ce qui est débloqué (zones, améliorations) */
export function effDay() {
  const s = Save.get()
  if (s.day > LAST_DAY) return LAST_DAY + 1
  return dayAvailable() ? s.day : s.day - 1
}

export const dayDef = (n = Save.get().day) => DAYS[Math.min(n, LAST_DAY) - 1]

const needsOk = (o: Obj) => (o.need ?? []).every((id) => Save.isDone(id))

/** missions du jour pas encore terminées (y compris celles qui attendent une autre) */
export function pendingMain(): Obj[] {
  if (!dayAvailable()) return []
  return dayDef().objs.filter((o) => !Save.isDone(o.id))
}

/** missions actuellement faisables (dépendances remplies) */
export function activeMain(): Obj[] {
  return pendingMain().filter(needsOk)
}

export function activeSides(): Obj[] {
  const d = effDay()
  return SIDES.filter((o) => (o.from ?? 1) <= d && !Save.isDone(o.id) && needsOk(o) && zoneUnlocked(o.zone))
}

/** quêtes secondaires déjà commencées (affichées dans la liste) */
export function startedSides(): Obj[] {
  return activeSides().filter((o) => (o.need ?? []).length > 0)
}

export function objsInZone(z: ZoneId): Obj[] {
  return [...activeMain(), ...activeSides()].filter((o) => o.zone === z)
}

export function zoneUnlocked(z: ZoneId) {
  if (z === 'grotte') return Save.isDone('d13.trappe') || finished()
  return ZONES[z].unlock <= effDay()
}

export function dayComplete() {
  return dayAvailable() && dayDef().objs.every((o) => Save.isDone(o.id))
}

/** clôture le jour courant ; renvoie le numéro du jour terminé */
export function closeDay() {
  const s = Save.get()
  const n = s.day
  const d = dayDef(n)
  s.journal = s.journal.filter((j) => j.day !== n)
  s.journal.push({ day: n, titre: d.titre, texte: d.journal })
  s.journal.sort((a, b) => a.day - b.day)
  s.day = n + 1
  s.lastDoneDate = today()
  s.dayIntroSeen = false
  Save.changed()
  return n
}

/** Démarre le jour (date de début) */
export function markIntroSeen() {
  const s = Save.get()
  s.dayIntroSeen = true
  s.dayStartedOn = today()
  Save.changed()
}

/** clé du « ramassage » quotidien : se renouvelle chaque jour réel et chaque jour d'histoire */
export const pickKey = () => `${today()}|${Save.get().day}`

export function objText(o: Obj) {
  return o.text
}

/**
 * Répare une partie interrompue : si une rénovation est faite mais que la mission
 * correspondante n'a pas été cochée (page rechargée au mauvais moment), on la coche.
 * Renvoie true si quelque chose a été réparé.
 */
export function healProgress() {
  const day = Save.get().day
  let fixed = false
  for (const d of DAYS) {
    if (d.n > day) break
    for (const o of d.objs) {
      if (o.build && Save.hasUpgrade(o.build) && !Save.isDone(o.id)) {
        Save.markDone(o.id)
        fixed = true
      }
    }
  }
  return fixed
}
