import { DEFAULT_OUTFIT } from './art/characters'

const KEY = 'alpes-refuge-save-v1'

export type Res = 'bois' | 'pierre' | 'aide'

export interface SaveData {
  day: number // jour de l'histoire en cours (1..18), 19 = fin (exploration libre)
  dayStartedOn: string // date locale (AAAA-MM-JJ) où le jour courant a commencé
  dayIntroSeen: boolean
  lastDoneDate: string // date locale où le dernier jour a été terminé
  done: string[] // objectifs terminés (ex : "d3.notaire")
  res: Record<Res, number>
  upgrades: string[]
  items: string[] // équipement
  outfits: { thibaud: string; marion: string }
  unlockedOutfits: string[]
  collected: string[] // edelweiss, souvenirs, panoramas, plans…
  flags: Record<string, number | boolean | string>
  achievements: string[]
  journal: { day: number; titre: string; texte: string }[]
  picked: { date: string; ids: string[] } // ressources ramassées aujourd'hui
  stats: { falls: number; skiBest: number; gaston: number; bernard: number; playMinutes: number }
  tester: boolean
  createdAt: number
}

export function today() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function fresh(): SaveData {
  return {
    day: 1,
    dayStartedOn: '',
    dayIntroSeen: false,
    lastDoneDate: '',
    done: [],
    res: { bois: 0, pierre: 0, aide: 0 },
    upgrades: [],
    items: [],
    outfits: { ...DEFAULT_OUTFIT },
    unlockedOutfits: ['sommet_t', 'carreaux', 'sommet_m'],
    collected: [],
    flags: {},
    achievements: [],
    journal: [],
    picked: { date: '', ids: [] },
    stats: { falls: 0, skiBest: 0, gaston: 0, bernard: 0, playMinutes: 0 },
    tester: false,
    createdAt: Date.now(),
  }
}

let data: SaveData = load()

function load(): SaveData {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return fresh()
    const f = fresh()
    const d = JSON.parse(raw)
    return { ...f, ...d, res: { ...f.res, ...d.res }, stats: { ...f.stats, ...d.stats }, outfits: { ...f.outfits, ...d.outfits } }
  } catch {
    return fresh()
  }
}

export function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
  } catch {
    /* stockage indisponible */
  }
}

type Listener = () => void
const listeners = new Set<Listener>()

export const Save = {
  get: () => data,
  onChange(l: Listener) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
  changed() {
    persist()
    listeners.forEach((l) => l())
  },
  hasProgress: () => data.day > 1 || data.done.length > 0 || data.dayIntroSeen,
  reset() {
    const tester = data.tester
    data = fresh()
    data.tester = tester
    Save.changed()
  },
  isDone: (id: string) => data.done.includes(id),
  markDone(id: string) {
    if (!data.done.includes(id)) data.done.push(id)
    Save.changed()
  },
  add(r: Res, n: number) {
    data.res[r] = Math.max(0, data.res[r] + n)
    Save.changed()
  },
  canPay(cost: Partial<Record<Res, number>>) {
    return (Object.keys(cost) as Res[]).every((k) => data.res[k] >= (cost[k] ?? 0))
  },
  pay(cost: Partial<Record<Res, number>>) {
    for (const k of Object.keys(cost) as Res[]) data.res[k] -= cost[k] ?? 0
    Save.changed()
  },
  hasUpgrade: (id: string) => data.upgrades.includes(id),
  addUpgrade(id: string) {
    if (!data.upgrades.includes(id)) data.upgrades.push(id)
    Save.changed()
  },
  hasItem: (id: string) => data.items.includes(id),
  giveItem(id: string) {
    if (!data.items.includes(id)) data.items.push(id)
    Save.changed()
  },
  unlockOutfit(id: string) {
    if (!data.unlockedOutfits.includes(id)) data.unlockedOutfits.push(id)
    Save.changed()
  },
  has: (id: string) => data.collected.includes(id),
  collect(id: string) {
    if (data.collected.includes(id)) return false
    data.collected.push(id)
    Save.changed()
    return true
  },
  flag: (k: string) => data.flags[k],
  setFlag(k: string, v: number | boolean | string) {
    data.flags[k] = v
    Save.changed()
  },
  unlock(id: string) {
    if (data.achievements.includes(id)) return false
    data.achievements.push(id)
    Save.changed()
    return true
  },
  pickedToday(id: string) {
    if (data.picked.date !== `${today()}|${data.day}`) return false
    return data.picked.ids.includes(id)
  },
  pick(id: string) {
    const k = `${today()}|${data.day}`
    if (data.picked.date !== k) data.picked = { date: k, ids: [] }
    data.picked.ids.push(id)
    Save.changed()
  },
  journal(day: number, titre: string, texte: string) {
    data.journal = data.journal.filter((j) => j.day !== day)
    data.journal.push({ day, titre, texte })
    data.journal.sort((a, b) => a.day - b.day)
    Save.changed()
  },
}
