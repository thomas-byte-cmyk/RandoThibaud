import type { Res } from '../save'

export interface Upgrade {
  id: string
  nom: string
  desc: string
  cost: Partial<Record<Res, number>>
  day: number // jour où l'amélioration devient disponible
  atelier?: number // difficulté du mini-jeu de charpenterie (sinon construction directe)
}

export const UPGRADES: Upgrade[] = [
  { id: 'porte', nom: 'La porte', desc: 'Une porte qui ferme. Le luxe.', cost: { bois: 3 }, day: 1, atelier: 1 },
  { id: 'toit1', nom: 'Le toit (rustines)', desc: 'Boucher les trous du toit. Les plus gros.', cost: { bois: 5 }, day: 2 },
  { id: 'fenetres', nom: 'Les fenêtres', desc: 'Des vitres à la place des planches.', cost: { bois: 3, aide: 2 }, day: 3 },
  { id: 'cheminee', nom: 'La cheminée', desc: 'En pierre du lac. Fini les nuits à 4 °C.', cost: { pierre: 4, bois: 1 }, day: 4 },
  { id: 'toit2', nom: 'Le toit (complet)', desc: 'Un vrai toit en bardeaux, posé par un vrai charpentier.', cost: { bois: 6, pierre: 2 }, day: 5, atelier: 2 },
  { id: 'volets', nom: 'Les volets', desc: 'Rouges, avec des cœurs découpés. Non négociable.', cost: { bois: 3, aide: 1 }, day: 6 },
  { id: 'terrasse', nom: 'La terrasse', desc: 'Pour les fondues au soleil (et les fans d’Ueli).', cost: { bois: 5, pierre: 2, aide: 1 }, day: 7, atelier: 2 },
  { id: 'facade', nom: 'La façade', desc: 'Du bois neuf, des poutres, de la fierté.', cost: { bois: 6, aide: 3 }, day: 9, atelier: 3 },
  { id: 'balcon', nom: 'Le balcon', desc: 'Avec une balustrade sculptée main.', cost: { bois: 6, pierre: 2 }, day: 12, atelier: 3 },
  { id: 'fontaine', nom: 'La fontaine', desc: 'De l’eau de source. Monsieur Bernard approuve.', cost: { pierre: 5, aide: 2 }, day: 14 },
  { id: 'enseigne', nom: 'L’enseigne', desc: 'Le nom du refuge, enfin lisible.', cost: { bois: 3, aide: 2 }, day: 17, atelier: 4 },
  { id: 'lanternes', nom: 'Les lanternes', desc: 'Pour la fête. Et pour retrouver la porte la nuit.', cost: { bois: 2, aide: 3 }, day: 17 },
  { id: 'drapeau', nom: 'Le drapeau', desc: 'Rouge à croix blanche, évidemment.', cost: { aide: 2 }, day: 18 },
]

export const upgrade = (id: string) => UPGRADES.find((u) => u.id === id)!
