# Les Alpes n’ont qu’à bien se tenir !

Un jeu d’aventure offert à **Thibaud et Marion** : ils héritent d’un refuge délabré au-dessus de Bärgdorf, le rénovent, explorent la vallée et découvrent le secret de Rosa et Anselme… jusqu’à la grande fête de réouverture.

- **18 jours d’histoire** (10 à 20 minutes chacun), qui s’enchaînent librement.
- 8 zones + une zone secrète, 6 mini-jeux, 13 améliorations du refuge, des tenues, des succès, des quêtes cachées.
- Jouable sur ordinateur et sur téléphone (en mode paysage). La progression est sauvegardée dans le navigateur.

## Jouer
- **Téléphone** : boutons à l’écran (◀ ▶ pour marcher, ⤒ pour sauter, E pour agir, ⇄ pour changer de personnage).
- **Ordinateur** : flèches + Espace, E pour agir, Tab pour changer de personnage.
- Les jours de l’histoire s’enchaînent sans attendre : dès que les missions d’un jour sont finies, le suivant est disponible sur la carte.

## Personnaliser
Le message de fin et la signature sont dans `src/game/config.ts`.

## Technique
Vite + React + TypeScript + Phaser 3. Tous les dessins sont générés par le code (aucune image externe).
`npm install` puis `npm run dev` pour lancer en local. Le site est publié automatiquement sur GitHub Pages à chaque envoi sur la branche `main` (voir `.github/workflows/deploy.yml`).
