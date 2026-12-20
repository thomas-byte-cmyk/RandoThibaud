export interface Achievement {
  id: string
  titre: string
  desc: string
}

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'premier_clou', titre: 'Premier clou', desc: 'Réparer la porte du refuge. Le reste suivra (un jour).' },
  { id: 'prof_marmottes', titre: 'Coach des marmottes', desc: 'Trois étoiles au WOD des marmottes.' },
  { id: 'bernard5', titre: 'Monsieur Bernard 5 – Vous 0', desc: 'Se faire bloquer cinq fois par le bouquetin.' },
  { id: 'gaston10', titre: 'Le pire conseiller des Alpes', desc: 'Écouter dix conseils de Gaston. Et n’en suivre aucun.' },
  { id: 'chutes10', titre: 'Le ski, c’est surtout tomber', desc: 'Tomber dix fois à ski.' },
  { id: 'ueli_bat', titre: 'Plus rapide qu’Ueli', desc: 'Battre Ueli à la course (il ne l’admettra jamais).' },
  { id: 'paperasse', titre: 'Paperasse niveau expert', desc: 'Survivre à l’avalanche administrative.' },
  { id: 'edelweiss', titre: 'Herbier vivant', desc: 'Trouver tous les edelweiss (et ne pas les cueillir).' },
  { id: 'panoramas', titre: 'Photographe des cimes', desc: 'Photographier tous les panoramas.' },
  { id: 'cinq_travaux', titre: 'Tout en bois', desc: 'Faire cinq améliorations au refuge.' },
  { id: 'chalet', titre: 'Chalet de rêve', desc: 'Terminer toutes les améliorations du refuge.' },
  { id: 'defile', titre: 'Défilé alpin', desc: 'Changer de tenue à la garde-robe.' },
  { id: 'cadenas', titre: 'Cambrioleurs honnêtes', desc: 'Ouvrir un cadenas du premier coup.' },
  { id: 'kevin', titre: 'Service client des marmottes', desc: 'Rendre son téléphone à Kevin.' },
  { id: 'croissants', titre: 'Livraison express', desc: 'Livrer les croissants de Mme Rösli encore chauds.' },
  { id: 'trophee', titre: 'Champion de la modestie', desc: 'Rendre à Ueli son trophée (le 47e).' },
  { id: 'cloche', titre: 'Sonnez les cloches', desc: 'Réparer la cloche de l’église de Bärgdorf.' },
  { id: 'farmer', titre: 'Farmer carry', desc: 'Ramasser trente charges de bois ou de pierre. La salle de crossfit peut aller se rhabiller.' },
  { id: 'semaine', titre: 'Une semaine de montagne', desc: 'Terminer sept jours d’aventure.' },
  { id: 'nuit', titre: 'Noctambules', desc: 'Explorer le lac en pleine nuit.' },
  { id: 'sommet', titre: 'Le sommet sans nom', desc: 'Atteindre le sommet secret.' },
  { id: 'fin', titre: 'Les Alpes se tiennent bien', desc: 'Rouvrir le refuge avec tout le monde.' },
]
