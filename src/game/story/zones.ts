import type { Theme } from '../ui'
import type { Res } from '../save'

export type ZoneId = 'refuge' | 'foret' | 'village' | 'lac' | 'scierie' | 'station' | 'haute' | 'grotte' | 'sommet'

/** [texture, x, y (bas de l'image, 600 = sol), échelle, profondeur, teinte] */
export type Decor = [string, number, number?, number?, number?, number?]

export interface ZoneDef {
  id: ZoneId
  nom: string
  sous: string
  theme: Theme
  themeByDay?: Record<number, Theme>
  w: number
  unlock: number
  ground: string
  groundTint?: number
  ledgeTex: string
  gaps: [number, number][]
  ledges: [number, number, number][]
  decor: Decor[]
  res: { kind: Res; x: number; y?: number }[]
  edel: [number, number][]
  panorama: { x: number; y?: number; nom: string; texte: string }
  npcs: { id: string; x: number; from?: number; flip?: boolean }[]
  spots: Record<string, number>
  bernard?: number
  marmots?: number[]
  map: { x: number; y: number }
}

export const ZONES: Record<ZoneId, ZoneDef> = {
  refuge: {
    id: 'refuge',
    nom: 'Le refuge',
    sous: 'Votre héritage (en kit)',
    theme: 'day',
    themeByDay: { 1: 'dawn', 6: 'night', 18: 'sunset' },
    w: 2500,
    unlock: 1,
    ground: 'ground_grass',
    ledgeTex: 'ledge_wood',
    gaps: [],
    ledges: [
      [1950, 470, 180],
      [2150, 360, 160],
    ],
    decor: [
      ['sapin', 160, 600, 1, 4],
      ['sapin', 1760, 600, 1.1, 4],
      ['sapinSmall', 1860, 600, 1, 4],
      ['logpile', 1530, 600, 0.9, 6],
      ['sign', 90, 600, 1, 6],
      ['sapin', 2420, 600, 1.2, 4],
      ['rock', 2000, 600, 1, 6],
    ],
    res: [
      { kind: 'bois', x: 2010, y: 420 },
      { kind: 'bois', x: 2300, y: 540 },
      { kind: 'bois', x: 1820, y: 540 },
    ],
    edel: [
      [2200, 300],
      [420, 360],
    ],
    panorama: { x: 2380, nom: 'Le balcon du refuge', texte: 'Toute la vallée de Bärgdorf, le lac et, tout au fond, un sommet sans nom.' },
    npcs: [],
    spots: { arrivee: 560, porte: 1100, grenier: 1180, etabli: 1420, atelier: 1480, armoire: 1600, boite: 330, cave: 1700, terrasse: 900 },
    marmots: [1900],
    map: { x: 800, y: 410 },
  },
  foret: {
    id: 'foret',
    nom: 'La forêt des mélèzes',
    sous: 'Bois, champignons et marmottes',
    theme: 'forest',
    w: 3400,
    unlock: 2,
    ground: 'ground_grass',
    ledgeTex: 'ledge_wood',
    gaps: [
      [1250, 1420],
      [2650, 2790],
    ],
    ledges: [
      [1220, 470, 230],
      [1580, 400, 160],
      [1800, 300, 160],
      [2600, 460, 230],
      [3050, 420, 160],
    ],
    decor: [
      ['sign', 90, 600, 1, 6],
      ['sapin', 300, 600, 1.2, 4],
      ['sapin', 520, 600, 1, 4],
      ['sapinSmall', 700, 600, 1, 4],
      ['mushroom', 780, 600, 1, 6],
      ['sapin', 1000, 600, 1.3, 4],
      ['sapin', 1550, 600, 1.1, 4],
      ['mushroom', 1700, 600, 0.8, 6],
      ['sapin', 2100, 600, 1.4, 4],
      ['sapinSmall', 2250, 600, 1, 4],
      ['sapin', 2450, 600, 1.2, 4],
      ['sapin', 2950, 600, 1.1, 4],
      ['mushroom', 3150, 600, 1, 6],
      ['sapin', 3330, 600, 1.3, 4],
    ],
    res: [
      { kind: 'bois', x: 640 },
      { kind: 'bois', x: 1050 },
      { kind: 'bois', x: 1640, y: 350 },
      { kind: 'bois', x: 2300 },
      { kind: 'bois', x: 3100, y: 370 },
    ],
    edel: [
      [1860, 240],
      [2660, 400],
      [3300, 480],
    ],
    panorama: { x: 3250, nom: 'La clairière', texte: 'Un rayon de soleil traverse les mélèzes. Une marmotte fait semblant de ne pas poser pour la photo.' },
    npcs: [],
    spots: { marmottes: 1950, melèze: 2450, kevin: 900 },
    bernard: 2200,
    marmots: [700, 1900, 2950],
    map: { x: 570, y: 470 },
  },
  village: {
    id: 'village',
    nom: 'Bärgdorf',
    sous: 'Le village (et ses avis tranchés)',
    theme: 'village',
    w: 3200,
    unlock: 3,
    ground: 'ground_grass',
    ledgeTex: 'ledge_wood',
    gaps: [],
    ledges: [
      [880, 420, 160],
      [1080, 330, 140],
      [2380, 400, 180],
      [2600, 300, 140],
    ],
    decor: [
      ['sign', 90, 600, 1, 6],
      ['house', 420, 600, 1, 3],
      ['shopsign', 560, 470, 1, 5],
      ['house', 1050, 600, 0.9, 3],
      ['fountain', 1600, 600, 1, 6],
      ['church', 2050, 600, 1, 3],
      ['house', 2600, 600, 1, 3],
      ['sapin', 2900, 600, 1, 4],
      ['sapinSmall', 3050, 600, 1, 4],
      ['board', 1820, 600, 1, 6],
    ],
    res: [
      { kind: 'aide', x: 800 },
      { kind: 'aide', x: 1400 },
      { kind: 'aide', x: 2450, y: 350 },
      { kind: 'aide', x: 2900 },
    ],
    edel: [
      [1120, 270],
      [2650, 240],
      [3150, 480],
    ],
    panorama: { x: 3080, nom: 'Le clocher de Bärgdorf', texte: 'Les toits de Bärgdorf, la boulangerie qui fume et le refuge, là-haut, qui a l’air bien seul.' },
    npcs: [
      { id: 'rosli', x: 620, from: 3 },
      { id: 'gaston', x: 1300, from: 3 },
      { id: 'zbinden', x: 2250, from: 3 },
      { id: 'villageois1', x: 1750, from: 3, flip: true },
      { id: 'villageois2', x: 2780, from: 3 },
    ],
    spots: { place: 1600, eglise: 2050, mairie: 2250, boulangerie: 620 },
    bernard: 2500,
    map: { x: 700, y: 600 },
  },
  lac: {
    id: 'lac',
    nom: 'Le lac de l’Alpette',
    sous: 'Pierres plates et eau glacée',
    theme: 'lake',
    themeByDay: { 11: 'night' },
    w: 3400,
    unlock: 4,
    ground: 'ground_grass',
    ledgeTex: 'ledge',
    gaps: [
      [1450, 1900],
    ],
    ledges: [
      [1500, 520, 110],
      [1660, 470, 110],
      [1800, 520, 110],
      [2900, 420, 160],
    ],
    decor: [
      ['sign', 90, 600, 1, 6],
      ['reeds', 600, 600, 1, 6],
      ['sapin', 300, 600, 1.1, 4],
      ['reeds', 1380, 600, 1, 6],
      ['reeds', 1960, 600, 1, 6],
      ['boathouse', 2500, 600, 1, 3],
      ['waterfall', 3200, 600, 1, 3],
      ['sapinSmall', 2200, 600, 1, 4],
      ['rock', 1100, 600, 1, 6],
    ],
    res: [
      { kind: 'pierre', x: 820 },
      { kind: 'pierre', x: 1150 },
      { kind: 'pierre', x: 1700, y: 420 },
      { kind: 'pierre', x: 2100 },
      { kind: 'pierre', x: 2950, y: 370 },
    ],
    edel: [
      [1660, 380],
      [2980, 340],
      [400, 470],
    ],
    panorama: { x: 2750, nom: 'Le miroir de l’Alpette', texte: 'Le lac reflète les sommets si bien qu’on ne sait plus dans quel sens tenir l’appareil.' },
    npcs: [],
    spots: { bernard: 1200, cabane: 2500, cascade: 3200, rive: 700, reflet: 2150 },
    bernard: 1250,
    marmots: [2250],
    map: { x: 1010, y: 600 },
  },
  scierie: {
    id: 'scierie',
    nom: 'La vieille scierie',
    sous: 'Chez Fritz (sonnez fort)',
    theme: 'forest',
    w: 3000,
    unlock: 5,
    ground: 'ground_wood',
    ledgeTex: 'ledge_wood',
    gaps: [[2150, 2300]],
    ledges: [
      [900, 450, 160],
      [2120, 460, 220],
      [2500, 380, 160],
    ],
    decor: [
      ['sign', 90, 600, 1, 6],
      ['sapin', 300, 600, 1.2, 4],
      ['logpile', 700, 600, 1, 6],
      ['sawmill', 1550, 600, 1, 3],
      ['logpile', 1950, 600, 1.1, 6],
      ['sapin', 2700, 600, 1.2, 4],
      ['sapinSmall', 2850, 600, 1, 4],
    ],
    res: [
      { kind: 'bois', x: 600 },
      { kind: 'bois', x: 960, y: 400 },
      { kind: 'bois', x: 2000 },
      { kind: 'bois', x: 2550, y: 330 },
      { kind: 'bois', x: 2800 },
    ],
    edel: [
      [2560, 320],
      [980, 380],
    ],
    panorama: { x: 2900, nom: 'Le bief de la scierie', texte: 'La grande roue tourne à nouveau, et Fritz fait semblant de ne pas être ému.' },
    npcs: [{ id: 'fritz', x: 1250, from: 5 }],
    spots: { roue: 1700, plans: 1250, fritz: 1250 },
    bernard: 2400,
    map: { x: 540, y: 300 },
  },
  station: {
    id: 'station',
    nom: 'La station du Grand-Ueli',
    sous: 'Un télésiège, un champion autoproclamé',
    theme: 'snow',
    themeByDay: { 17: 'night' },
    w: 3200,
    unlock: 7,
    ground: 'ground_snow',
    ledgeTex: 'ledge_snow',
    gaps: [],
    ledges: [
      [1900, 450, 170],
      [2150, 350, 150],
    ],
    decor: [
      ['sign', 90, 600, 1, 6],
      ['sapinSnow', 300, 600, 1.1, 4],
      ['pylon', 700, 600, 1, 3],
      ['snowman', 1100, 600, 1, 6],
      ['flag', 1500, 600, 1, 6],
      ['pylon', 1700, 600, 1, 3],
      ['sapinSnow', 2500, 600, 1.2, 4],
      ['pylon', 2700, 600, 1, 3],
      ['sapinSnow', 3050, 600, 1, 4],
    ],
    res: [
      { kind: 'pierre', x: 2600 },
      { kind: 'bois', x: 2900 },
      { kind: 'aide', x: 1300 },
    ],
    edel: [
      [2200, 290],
      [3100, 480],
    ],
    panorama: { x: 2300, y: 350, nom: 'La gare du télésiège', texte: 'Des pistes à perte de vue, et un panneau « Ueli, 11 fois champion de la Coupe Ueli ».' },
    npcs: [{ id: 'ueli', x: 900, from: 7 }],
    spots: { ueli: 900, depart: 1500, kiosque: 900 },
    bernard: 2000,
    map: { x: 1150, y: 400 },
  },
  haute: {
    id: 'haute',
    nom: 'La haute montagne',
    sous: 'Rochers, névés et vertige',
    theme: 'high',
    w: 3600,
    unlock: 8,
    ground: 'ground_snow',
    ledgeTex: 'ledge_snow',
    gaps: [
      [900, 1060],
      [1800, 1980],
      [2700, 2840],
    ],
    ledges: [
      [880, 480, 200],
      [1250, 420, 160],
      [1450, 320, 160],
      [1780, 470, 220],
      [2300, 430, 160],
      [2680, 470, 180],
      [3150, 380, 160],
    ],
    decor: [
      ['sign', 90, 600, 1, 6],
      ['rock', 500, 600, 1.2, 6],
      ['boulder', 1200, 600, 1, 6],
      ['rock', 2100, 600, 1, 6],
      
      ['rock', 3000, 600, 1, 6],
    ],
    res: [
      { kind: 'pierre', x: 600 },
      { kind: 'pierre', x: 1500, y: 270 },
      { kind: 'pierre', x: 2400 },
      { kind: 'pierre', x: 3000 },
    ],
    edel: [
      [1500, 250],
      [2360, 370],
      [3200, 320],
    ],
    panorama: { x: 2950, nom: 'Le col des Choucas', texte: 'D’ici on voit trois pays, quatre glaciers et Monsieur Bernard qui vous regarde de haut.' },
    npcs: [{ id: 'lina', x: 700, from: 8 }],
    spots: { lina: 700, cairn: 3250, congere: 3480, telephone: 1530 },
    bernard: 2150,
    marmots: [600],
    map: { x: 1060, y: 230 },
  },
  grotte: {
    id: 'grotte',
    nom: 'La grotte d’Anselme',
    sous: 'Sous le refuge, depuis toujours',
    theme: 'night',
    w: 2200,
    unlock: 13,
    ground: 'ground_snow',
    groundTint: 0x6b5a4a,
    ledgeTex: 'ledge',
    gaps: [[1000, 1150]],
    ledges: [
      [980, 470, 190],
      [1400, 420, 160],
    ],
    decor: [
      ['cave_door', 120, 600, 1, 3],
      ['lantern', 600, 480, 1, 6],
      ['crate', 1500, 600, 1, 6],
      ['lantern', 1700, 480, 1, 6],
      ['crate', 2000, 600, 1, 6],
    ],
    res: [{ kind: 'pierre', x: 1450, y: 370 }],
    edel: [],
    panorama: { x: 2100, nom: 'La voûte', texte: 'Sur la paroi, gravé au couteau : « A + R, ici on a été heureux ».' },
    npcs: [],
    spots: { coffre: 1850 },
    map: { x: 905, y: 470 },
  },
  sommet: {
    id: 'sommet',
    nom: 'Le sommet sans nom',
    sous: 'Là où Rosa et Anselme ont tout caché',
    theme: 'sunset',
    w: 2800,
    unlock: 15,
    ground: 'ground_snow',
    ledgeTex: 'ledge_snow',
    gaps: [
      [700, 2300],
    ],
    ledges: [
      [690, 520, 160],
      [900, 440, 140],
      [1080, 360, 140],
      [1280, 440, 140],
      [1470, 360, 140],
      [1660, 280, 140],
      [1860, 360, 140],
      [2060, 440, 140],
      [2220, 520, 120],
    ],
    decor: [
      ['sign', 90, 600, 1, 6],
      ['rock', 400, 600, 1, 6],
      ['cross', 2600, 600, 1, 5],
      ['flag', 2450, 600, 1, 6],
    ],
    res: [],
    edel: [
      [1110, 300],
      [1690, 220],
      [2500, 480],
    ],
    panorama: { x: 2700, nom: 'Le sommet sans nom', texte: 'Le monde entier, en dessous. Rosa et Anselme avaient raison : ça valait le détour.' },
    npcs: [],
    spots: { capsule: 2550 },
    map: { x: 860, y: 110 },
  },
}

export const ZONE_ORDER: ZoneId[] = ['refuge', 'foret', 'village', 'lac', 'scierie', 'station', 'haute', 'grotte', 'sommet']

export const EDEL_TOTAL = ZONE_ORDER.reduce((n, z) => n + ZONES[z].edel.length, 0)
export const PANO_TOTAL = ZONE_ORDER.length
