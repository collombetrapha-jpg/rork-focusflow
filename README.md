# FocusFlow

Prototype d'application mobile (iOS et Android) pour aider à rester concentré.

> Projet personnel créé avec [Rork](https://rork.com), un outil qui génère des applications à partir d'instructions en langage naturel.

<p>
  <img src="docs/ecran-focus.png" width="300" alt="Écran Focus : coach et tâches rapides">
  <img src="docs/ecran-projets.png" width="300" alt="Écran Projets : objectifs de la semaine">
</p>

## Le problème
Téléphone, bruit, multitâche : on commence une tâche, puis on décroche. FocusFlow réunit au même endroit le minuteur, les tâches et le suivi des progrès.

## Ce qui est en place
- Minuteur Pomodoro, avec un mode strict qui surveille si l'on quitte l'application
- Projets et tâches rapides
- Statistiques : courbe de concentration, calendrier d'activité, répartition par catégorie
- Conseils calculés à partir des sessions (meilleur créneau, baisse de régime l'après-midi)
- Questionnaire de démarrage, thème clair ou sombre
- Données enregistrées sur le téléphone

## Ce qui est simulé pour l'instant
- **Coach** : les plans d'action viennent de modèles écrits à l'avance, pas encore d'une IA
- **Amis et classement** : utilisateurs fictifs, sans serveur
- **Statistiques** : l’application démarre avec des sessions d’exemple, et chaque nouvelle session est classée dans « travail »
- **Défis et programmes** : contenus d'exemple
- **Temps d'écran et calendrier** : les conseils affichés sont des exemples
- **Ambiances sonores** : l'interface existe, le son n'est pas encore branché

## Prochaines étapes
1. Brancher le coach sur un vrai modèle d'IA
2. Ajouter un serveur pour les comptes, les amis et le classement
3. Faire tester l'application à de vrais utilisateurs

## Technologies
React Native, Expo, TypeScript, Expo Router, AsyncStorage, RevenueCat (abonnements)

## Lancer le projet
Il faut [Node.js](https://nodejs.org) et [Bun](https://bun.sh).

```bash
git clone https://github.com/collombetrapha-jpg/rork-focusflow.git
cd rork-focusflow/expo
bun install
bun run start
```
