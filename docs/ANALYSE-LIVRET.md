# Analyse du Livret du citoyen 2026 et des ressources officielles

Ce document décrit comment le **Livret du citoyen — édition mai 2026** (ministère de l’Intérieur, 83 pages) a été transformé en base de connaissances pour l’application, et quelles ressources officielles complémentaires ont été utilisées.

## 1. Sources

| Source | Usage dans l’application |
|---|---|
| Livret du citoyen, édition mai 2026 ([page officielle](https://www.immigration.interieur.gouv.fr/documentation/guides-textes-et-brochures/livret-du-citoyen.html)) | Source principale : fiches, notions, explications, frise, cartes, schémas. Toutes les références « Livret p. X » renvoient à la pagination du PDF. |
| Liste officielle des questions de connaissance, mention naturalisation (258 questions, ministère de l’Intérieur) | Les 258 intitulés sont repris dans la banque de QCM (numéro officiel conservé). Les réponses et explications ont été rédigées à partir du Livret ; les réponses proposées par des sites tiers n’ont pas été reprises. |
| Arrêté du 10 octobre 2025 relatif au programme, aux épreuves et aux modalités d’organisation de l’examen civique | Répartition des 40 questions par thème et sous-thème (simulateur d’examen). |
| formation-civique.interieur.gouv.fr ; service-public.gouv.fr (fiche « Examen civique ») | Déroulement de l’examen : 40 QCM en français, 28 questions de connaissances et 12 mises en situation, 4 propositions dont une seule bonne, 45 minutes maximum, réussite à 32/40 (80 %). |
| Textes officiels ponctuels (préambule de 1946, Code général des collectivités territoriales, Code de procédure pénale, Code du travail) | Uniquement pour les questions officielles dont la réponse n’est pas dans le Livret (§ 6). |

## 2. Méthode

1. Le PDF ne contient pas de couche texte : ses 83 pages ont été converties en images puis lues par reconnaissance de caractères (Tesseract, français), avec relecture des passages utilisés.
2. Le contenu a été découpé en 24 chapitres et rattaché aux cinq thématiques officielles de l’examen.
3. Pour chaque chapitre : reformulation en français simple, en points courts ; conservation des dates, chiffres, personnages, institutions, définitions et principes ; références de pages pour chaque section.
4. Les notions indispensables de chaque chapitre forment la rubrique « À retenir absolument », qui sert aussi de paquet de flashcards (305 notions classées en dates, personnages, principes, institutions, chiffres, définitions).
5. Banque de QCM : 258 questions officielles + 166 questions tirées du Livret + 76 mises en situation. Chaque question a 4 propositions, une seule bonne réponse, une explication et ses pages. Les distracteurs ont été vérifiés pour qu’aucun ne soit défendable (par exemple : pas de 1999 comme distracteur de l’euro, pas de Mayotte dans une question sur un autre océan).
6. Règle absolue : aucune information non vérifiée. Ce qui ne figure pas dans le Livret est signalé comme « Précision hors Livret », avec sa source.

Les tests automatiques (`src/data/data.test.ts`) vérifient : unicité des identifiants, pages comprises entre 1 et 83, 4 propositions distinctes par question, couverture exacte des 258 questions officielles, existence des chapitres, des questions liées à la frise et aux schémas, des illustrations, et la conformité des examens blancs à la répartition officielle.

## 3. Organisation du Livret selon les cinq thématiques

### Principes et valeurs de la République (Livret p. 5-14)

| Fiche | Pages | Sections | Notions | QCM (dont officiels) |
|---|---|---|---|---|
| La devise : Liberté, Égalité, Fraternité | 6-7 | Liberté ; Égalité ; Fraternité | 9 | 24 (9) |
| Les symboles de la République | 8-9 | 14 juillet ; La Marseillaise ; Marianne, drapeau, langue, coq ; Respecter les symboles | 11 | 20 (11) |
| Une République indivisible, laïque, démocratique et sociale | 10-14 | La Constitution ; Indivisible ; Démocratique ; Sociale | 8 | 6 (3) |
| La laïcité | 10-13 | Ce que garantit la laïcité ; Neutralité de l’État (loi de 1905) ; Prosélytisme et blasphème ; La laïcité selon les lieux | 14 | 47 (16) |

### Système institutionnel et politique (Livret p. 15-23)

| Fiche | Pages | Sections | Notions | QCM (dont officiels) |
|---|---|---|---|---|
| Démocratie, État de droit et institutions | 16-18 | Démocratie et État de droit ; Séparation des pouvoirs ; Principales institutions | 14 | 21 (16) |
| Le droit de vote et les élections | 17-18 | Histoire du suffrage universel ; Conditions pour voter ; Le jour du vote ; Qui élit qui ? | 11 | 15 (10) |
| L’organisation territoriale | 19-21 | Communes ; Départements ; Régions ; Outre-mer et représentation de l’État | 12 | 30 (20) |
| L’Union européenne | 22-23 | Grandes étapes ; L’UE aujourd’hui | 16 | 26 (21) |

### Droits et devoirs (Livret p. 24-36)

| Fiche | Pages | Sections | Notions | QCM (dont officiels) |
|---|---|---|---|---|
| Droits fondamentaux et libertés individuelles | 25-27 | Textes garantissant les droits ; Liberté de pensée, de conscience et de religion ; Liberté d’expression et de la presse ; Liberté d’aller et venir | 10 | 25 (14) |
| Vie privée, dignité, disposer de son corps | 28-29 | Vie privée ; Dignité ; Disposer de son corps | 9 | 17 (3) |
| Sûreté, justice, droits politiques et environnement | 29-31 | Sûreté ; Justice ; Droits politiques ; Droits environnementaux | 9 | 21 (7) |
| Respecter les lois et les institutions | 32-33 | Trois catégories d’infractions ; Respect des institutions | 8 | 16 (6) |
| Les devoirs du citoyen | 34-36 | Valeurs et vie démocratique ; Charges publiques ; Défense ; Environnement, éducation, solidarité | 9 | 21 (8) |

### Histoire, géographie et culture (Livret p. 37-60)

| Fiche | Pages | Sections | Notions | QCM (dont officiels) |
|---|---|---|---|---|
| Du Moyen Âge à la Révolution française | 38-40 | Moyen Âge ; Ancien Régime ; Révolution ; Première République | 16 | 15 (6) |
| De Napoléon à la IIIe République | 41-43 | Premier Empire ; Restauration et monarchie de Juillet ; Deuxième République et abolition de l’esclavage ; Second Empire ; IIIe République | 16 | 17 (9) |
| Le XXe siècle : guerres mondiales et Ve République | 43-46 | Première et Seconde Guerres mondiales ; De la Libération à la Ve République ; Grandes avancées | 21 | 25 (14) |
| Présidents de la Ve République et personnalités naturalisées | 47-48 | Les présidents ; Personnalités naturalisées | 14 | 10 (4) |
| Le territoire et la géographie | 49-52 | Situation et frontières ; La France dans le monde ; Montagnes, fleuves, volcans, forêts | 17 | 26 (14) |
| Culture, musées, artistes et monuments | 53-56 | Accès à la culture ; Musées et monuments ; Artistes | 17 | 19 (16) |
| Langue française, fêtes, sport et gastronomie | 57-60 | Langue ; Fêtes ; Sport ; Gastronomie | 10 | 10 (2) |

### Vivre dans la société française (Livret p. 61-76)

| Fiche | Pages | Sections | Notions | QCM (dont officiels) |
|---|---|---|---|---|
| Se loger, se déplacer, vivre ensemble | 62-67 | Se loger ; Se déplacer ; Responsabilité civile ; Espace public ; Environnement | 12 | 22 (7) |
| La santé et les numéros d’urgence | 68-69 | Sécurité sociale et Assurance maladie ; Numéros d’urgence | 16 | 17 (9) |
| Travailler en France | 70-72 | Règles du travail ; Contrat et recherche d’emploi ; Entreprise et emploi public | 10 | 18 (9) |
| La vie familiale et l’école | 73-76 | Mariage et état civil ; Droits des parents ; Droits des enfants et autorité parentale ; École et numérique | 16 | 32 (24) |

Les annexes du Livret (Déclaration des droits de l’homme et du citoyen p. 78, Charte des droits et devoirs du citoyen français p. 79-80, ressources p. 81) sont citées depuis les fiches concernées.

## 4. Informations qui méritaient un support visuel

| Information du Livret | Support dans l’application |
|---|---|
| Frise des régimes politiques (p. 38) et événements (p. 39-47) | Frise interactive : 14 périodes, 52 événements avec contexte, importance, à retenir, personnages, mini-QCM |
| Régions, départements, chefs-lieux (p. 19-21) ; relief, fleuves, frontières, mers (p. 49-51) ; outre-mer (p. 19-20, 51-52) | Cartes : régions, relief et fleuves, villes, patrimoine, carte du monde de l’outre-mer, exercices de localisation |
| Séparation des pouvoirs, institutions, élections (p. 14-18) ; organisation territoriale (p. 19-21) ; parcours scolaire (p. 75) | Schémas interactifs cliquables |
| Symboles, devise, laïcité, infractions, numéros d’urgence, parcours scolaire, drapeau européen… | 27 illustrations dessinées pour l’application, sans reprendre de logo officiel |
| Progression de l’apprenant | Jauges par thème avec le seuil de 80 %, barre de maîtrise des flashcards, courbe des examens blancs avec la ligne 32/40, calendrier d’activité |

## 5. Répartition des 40 questions de l’examen

D’après l’arrêté du 10 octobre 2025 : 28 questions de connaissances et 12 mises en situation.

| Thème | Sous-thème | Questions | Questions disponibles dans l’application |
|---|---|---|---|
| Principes et valeurs (11) | Devise et symboles | 3 | 36 |
| | Laïcité | 2 | 23 |
| | Mises en situation | 6 | 38 |
| Système institutionnel et politique (6) | Démocratie et droit de vote | 3 | 22 |
| | Organisation de la République | 2 | 32 |
| | Institutions européennes | 1 | 21 |
| Droits et devoirs (11) | Droits fondamentaux | 2 | 31 |
| | Obligations et devoirs | 3 | 33 |
| | Mises en situation | 6 | 38 |
| Histoire, géographie et culture (8) | Périodes et personnages | 3 | 68 |
| | Territoires et géographie | 3 | 39 |
| | Patrimoine | 2 | 37 |
| Vivre dans la société française (4) | S’installer et résider | 1 | 19 |
| | Accès aux soins | 1 | 17 |
| | Travailler | 1 | 19 |
| | Autorité parentale et système éducatif | 1 | 27 |

Les examens blancs fixes sont construits en découpant chaque case en tranches successives : deux examens blancs n’ont jamais de question commune. Le nombre d’examens fixes (6) est limité par les mises en situation (38 par thème, 6 par examen) ; l’examen aléatoire permet de s’entraîner au-delà.

## 6. Différences relevées et précisions hors Livret

**Différences entre documents**

- **Devise de l’Union européenne** (p. 22) : le Livret indique « adoptée en 2020 » ; la devise « Unie dans la diversité » date de 2000. Aucune question de l’application ne porte sur cette année.
- **Le coq** (p. 8) : le Livret précise qu’il n’a pas de statut officiel ; la question officielle n° 16 attend pourtant « le coq » comme symbole visible sur les maillots de l’équipe de France (écusson visible sur la photo p. 59). La fiche explique les deux points.
- **Répartition des questions** : reprise de l’arrêté du 10 octobre 2025 ; le format général est confirmé par formation-civique.interieur.gouv.fr et service-public.gouv.fr. En cas de modification réglementaire, le texte en vigueur prévaut.

**Questions officielles dont la réponse n’est pas développée dans le Livret** (encadré « Précision hors Livret » dans l’application)

| N° | Question | Réponse retenue | Fondement |
|---|---|---|---|
| 16 | Symbole sur les maillots de l’équipe de France | Le coq | Photo du Livret p. 59 (écusson de la fédération) |
| 67 | Désignation des maires | Élus par le conseil municipal | Code général des collectivités territoriales |
| 95 | Droit de grève | Arrêt collectif du travail pour des revendications professionnelles | Préambule de 1946, alinéa 7 |
| 122 | Carte d’identité | Réservée aux personnes de nationalité française | Réglementation de la carte nationale d’identité |
| 124 | Juré d’assises | Devoir de participer (amende en cas d’absence sans motif) | Code de procédure pénale |
| 130 | Composition du jury d’assises | Citoyens tirés au sort sur les listes électorales (23 ans et plus) | Code de procédure pénale |
| 149 | Élection du président au suffrage universel direct | Depuis 1962 (référendum) | Le Livret ne donne pas la date |
| 163 | Euro monnaie officielle | 2002 (pièces et billets) ; existait depuis 1999 pour les paiements scripturaux | Le Livret retient 2002 |
| 206 | Principal port maritime | Marseille-Fos | Les autres propositions ne sont pas des ports maritimes |
| 236 | Travail non déclaré | Illégal | Code du travail (travail dissimulé) |

## 7. Limites

- La reconnaissance de caractères peut comporter des erreurs ponctuelles : les passages utilisés ont été relus, et chaque information renvoie à sa page pour vérification.
- Les mises en situation sont rédigées pour l’application à partir des règles du Livret ; elles ne reprennent pas de sujets d’examen réels (non publiés).
- Les tracés des fleuves et la position des territoires d’outre-mer sont simplifiés à visée pédagogique.
