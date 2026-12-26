# Parlez — Français Pareto 80/20 (6 mois · A2 → B2)

Application web interactive d'immersion en français conçue pour les hispanophones : parcours structuré sur **6 mois (180 jours, ajustable de 3 à 365 jours)**, **Lecture & Audio** avec shadowing, **répétition espacée (SRS)**, **atelier de phrases**, **simulateur de dialogues** et **dictionnaire contextuel au clic** (traduction espagnole + 2 exemples audio par mot).

**En ligne :** https://francais-pareto.cloud.run

## Fonctionnalités

- **Immersion en français** : interface, consignes, questions de compréhension et retours en français naturel, en tirant parti des cognats français-espagnol.
- **Dictionnaire contextuel au clic (`src/lexicon.js`)** : cliquez sur n'importe quel mot ou expression en français (y compris dans les questions des quiz) pour obtenir sa traduction en espagnol, sa note orale et au moins 2 phrases d'exemple avec audio.
- **Parcours 6 mois (`SIX_MONTH_PHASES`)** : progression mensuelle de A2 à B2 avec préréglages rapides (`30j` / `90j` / `180j`) et algorithme SRS calibré jusqu'à 90 jours.
- **Double moteur audio (`src/audio.js`)** : voix françaises du navigateur (gratuites, instantanées) + support optionnel de **Gemini 3.8 Flash TTS** (clé API Google AI Studio conservée uniquement dans le navigateur).
- **Synchronisation cloud optionnelle (`src/firebase.js`)** : local-first dans le navigateur + connexion Google (Firebase Auth + Firestore Enterprise) avec fusion automatique du progrès invité.

## Dialogues en situation

La séance du jour propose un dialogue adapté au mois en cours. Après les nouvelles situations, le programme revient tous les trois jours sur les dialogues précédents à retravailler. Les huit situations couvrent 21 échanges, de la boulangerie à la négociation d’un créneau d’intervention.

Écoute la réplique, réponds à voix haute et note ta formulation si tu le souhaites. Compare ensuite les trois réponses et écoute le modèle. Seul ton choix est évalué. Le brouillon reste en mémoire pour cette tentative, sans enregistrement du micro ni envoi au serveur. Tu peux reprendre uniquement les réponses à améliorer sans modifier ton meilleur score.

## Prononciation

Dans **Lecture & Audio → Texte** ou **Bilingue**, choisis le micro à côté d’une phrase. Dans **Dialogues**, ouvre « Prononciation » après avoir choisi ta réponse. Écoute le modèle puis essaie l’un des deux modes.

- **Ma voix** permet de réécouter une prise de 20 secondes maximum. La durée et les pauses sont estimées à partir du volume et peuvent être faussées par le bruit. La prise reste en mémoire sur ton appareil et disparaît à la fermeture ou au changement d’onglet.
- **Mots reconnus** démarre une nouvelle écoute uniquement avec « Parler et vérifier ». Le navigateur peut transmettre cette prise à son service de reconnaissance vocale. Parlez compare la transcription au modèle en français et indique les écarts. Ce résultat dépend du navigateur et ne mesure pas la qualité de chaque phonème. Parlez ne sauvegarde ni la voix ni la transcription.

Le micro nécessite HTTPS ou localhost et ton autorisation. La disponibilité de la reconnaissance dépend du navigateur. Les conseils et les modèles restent accessibles sans micro.

## Carnet et étude hors connexion

Dans le dictionnaire, choisis « Ajouter au carnet ». Dans **Cartes SRS → Mon carnet**, complète la phrase de mémoire. Si tu affiches la réponse, le mot revient deux minutes plus tard. Les phrases alternent au fil des révisions. Le carnet et les dictées restent dans ce navigateur, même avec un compte Google.

Après la première ouverture en ligne sur HTTPS ou localhost, attends la mention « Cours disponible hors connexion » en bas de page. Tu peux alors rouvrir le cours sans réseau ou l’ajouter à l’écran d’accueil si ton navigateur le permet. L’écoute hors connexion dépend des voix françaises installées. Le service worker conserve uniquement les fichiers publics du cours. Il exclut les appels à Firebase, à Gemini et aux autres services externes.

## Développement local (Node.js 20+)

```bash
npm ci
npm run verify   # Vérification syntaxique + tests + build esbuild
npm start        # Lance Express sur http://127.0.0.1:8080
```

Voir [`AGENTS.md`](./AGENTS.md) pour la carte d'architecture, les invariants produit et les conventions de contribution (optimisé pour Codex).

Pour le déploiement, exécute `npm run build` avant de publier le dossier `public/`. Les deux fichiers générés `app.js` et `sw.js` doivent provenir du même build. Les changements apportés au HTML, aux styles ou aux icônes nécessitent aussi un nouveau build.
