# Parlez — Français Pareto 80/20 (6 mois · A2 → B2)

Application web interactive d'immersion en français conçue pour les hispanophones : parcours structuré sur **6 mois (180 jours, ajustable de 3 à 365 jours)**, **Lecture & Audio** avec shadowing, **répétition espacée (SRS)**, **atelier de phrases**, **simulateur de dialogues** et **dictionnaire contextuel au clic** (traduction espagnole + 2 exemples audio par mot).

**En ligne :** https://francais-pareto.cloud.run

## Fonctionnalités

- **Immersion en français** : interface, consignes, questions de compréhension et retours en français naturel, en tirant parti des cognats français-espagnol.
- **Dictionnaire contextuel au clic (`src/lexicon.js`)** : cliquez sur n'importe quel mot ou expression en français (y compris dans les questions des quiz) pour obtenir sa traduction en espagnol, sa note orale et au moins 2 phrases d'exemple avec audio.
- **Parcours 6 mois (`SIX_MONTH_PHASES`)** : progression mensuelle de A2 à B2 avec préréglages rapides (`30j` / `90j` / `180j`) et algorithme SRS calibré jusqu'à 90 jours.
- **Double moteur audio (`src/audio.js`)** : voix françaises du navigateur (gratuites, instantanées) + support optionnel de **Gemini 3.8 Flash TTS** (clé API Google AI Studio conservée uniquement dans le navigateur).
- **Synchronisation cloud optionnelle (`src/firebase.js`)** : local-first dans le navigateur + connexion Google (Firebase Auth + Firestore Enterprise) avec fusion automatique du progrès invité.

## Développement local (Node.js 20+)

```bash
npm ci
npm run verify   # Vérification syntaxique + tests + build esbuild
npm start        # Lance Express sur http://127.0.0.1:8080
```

Voir [`AGENTS.md`](./AGENTS.md) pour la carte d'architecture, les invariants produit et les conventions de contribution (optimisé pour Codex).
