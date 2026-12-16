# Prépa Civique — compagnon de préparation à l’examen civique (naturalisation)

Application web (PWA, fonctionne hors connexion) qui transforme le **Livret du citoyen — édition mai 2026** (ministère de l’Intérieur) et les ressources officielles de l’examen civique en parcours d’apprentissage : fiches, QCM, flashcards, examens blancs, frise, cartes et schémas.

> Application **indépendante et non officielle**. Elle n’est ni éditée ni validée par le ministère de l’Intérieur.

## Contenu

| Élément | Volume |
|---|---|
| Fiches de révision (5 thématiques officielles) | 24 chapitres, chacun avec ses références de pages du Livret |
| Notions « À retenir absolument » = flashcards | 305 |
| Questions à choix multiple (4 propositions, 1 bonne réponse) | 500 : les 258 questions de la liste officielle, 166 questions tirées du Livret, 76 mises en situation |
| Examens blancs fixes, sans question commune | 6 (+ un examen aléatoire illimité) |
| Frise chronologique | 14 périodes, 52 événements |
| Cartes | 13 régions / 96 départements, relief, 5 fleuves, 24 villes et sites, 12 territoires d’outre-mer |
| Schémas interactifs | séparation des pouvoirs, « qui élit qui ? », Parlement, organisation territoriale, parcours scolaire |

Chaque question renvoie à sa page du Livret et à sa fiche. Les rares réponses que le Livret ne traite pas sont signalées par l’encadré « Précision hors Livret », avec le texte officiel utilisé. Le document [`docs/ANALYSE-LIVRET.md`](docs/ANALYSE-LIVRET.md) détaille la méthode, l’organisation du Livret par thème et les différences relevées entre les sources.

## Fonctionnalités (cahier des charges §16)

- **16.1 Frise chronologique** (`/frise`) : périodes cliquables, échelle resserrée pour les périodes anciennes, fiche de chaque date (contexte, importance, à retenir, personnages, liens), mini-QCM.
- **16.2 Cartes** (`/cartes`) : régions, relief / fleuves / mers, grandes villes, patrimoine, outre-mer ; panneau d’information au clic ; exercices « trouver la région », « placer la ville », « nommer le fleuve », « situer l’outre-mer ».
- **16.3 Schémas des institutions** (`/institutions`) : chaque case est cliquable (explication, pages, questions d’entraînement).
- **16.4 Flashcards** (`/flashcards`) : recto / verso, illustration, 4 niveaux (*Je ne connais pas*, *J’ai des difficultés*, *Je connais partiellement*, *Je maîtrise*) et répétition espacée (2 min, 1 jour, puis intervalles croissants).
- **16.5 Examens blancs** (`/examens`) : 40 questions (28 connaissances + 12 mises en situation), 45 minutes, 4 propositions, seuil 32/40 (80 %), répartition par thème de l’arrêté du 10 octobre 2025, reprise après fermeture, bilan détaillé et chapitres à renforcer.
- **16.6 Révision du jour** (`/revision-du-jour`) : séance de 15, 20 ou 30 minutes : nouvelles notions, flashcards dues, erreurs récentes, questions déjà étudiées, mini-test de validation.
- **16.7 À retenir absolument** (`/retenir` et dans chaque fiche) : dates, personnages, principes, institutions, chiffres, définitions ; filtres et mode « masquer les réponses ».
- **Suivi** (`/progression`) : courbe des examens blancs avec la ligne du seuil, réussite par thème, maîtrise des flashcards, calendrier d’activité, sauvegarde / restauration des données.

La progression est stockée dans le navigateur (`localStorage`) ; rien n’est envoyé sur Internet.

## Lancer le projet

```bash
npm install
```

```bash
npm run dev
```

```bash
npm test
```

```bash
npm run build
```

Le dossier `dist/` produit par `npm run build` est un site statique (chemins relatifs) : il peut être servi depuis n’importe quel dossier, ou embarqué dans une WebView.

## Organisation du code

```
src/
  data/            base de connaissances (aucune logique d’affichage)
    themes.ts      5 thématiques, sous-thèmes et quotas de l’examen
    chapters/      24 fiches : sections, points, pages, « à retenir » (= flashcards)
    questions/     500 QCM ; la bonne réponse est toujours choices[0] (mélangée à l’affichage)
    timeline.ts    périodes et événements de la frise
    geography.ts   régions, villes, fleuves, massifs, outre-mer, chiffres clés
    institutions.ts schémas interactifs
    geo/           fonds de carte précalculés (npm run geo)
    data.test.ts   tests de cohérence (identifiants, pages, couverture de la liste officielle, examens…)
  lib/             logique : examens, répétition espacée, séance du jour, statistiques, stockage
  components/      QCM, flashcards, graphiques, cartes, schémas, illustrations
  pages/           une page par route
```

Règle de maintenance : les flashcards sont identifiées par `chapitre#rang` ; ajoutez les nouvelles notions **à la fin** de la liste « à retenir » d’un chapitre pour ne pas décaler le suivi.

## Crédits

- Fond de carte des départements : [@svg-maps/france.departments](https://github.com/VictorCazanave/svg-maps), Victor Cazanave — CC BY 4.0.
- Fond de carte du monde : Natural Earth (domaine public), via world-atlas.
- Contenus : reformulés d’après le Livret du citoyen (édition mai 2026) et la liste officielle des questions de connaissance, ministère de l’Intérieur.
