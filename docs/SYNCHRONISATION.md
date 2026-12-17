# Synchronisation entre appareils

La page « Ma progression » permet de retrouver la même progression sur plusieurs appareils (iPhone, Android, ordinateur), sans compte ni e-mail :

1. Sur un premier appareil, « Créer mon code » donne un code de 12 caractères (par exemple `K7QF-M2XP-9TDA`).
2. Sur les autres appareils, « J’ai déjà un code » puis saisie du code.
3. La synchronisation se fait ensuite automatiquement : au démarrage, au retour sur l’application, au retour du réseau, et quelques secondes après chaque progrès.

## Fonctionnement

- Stockage : Cloud Firestore (Firebase), via son API REST (aucune bibliothèque ajoutée). Code : `src/lib/sync.ts`, configuration : `src/lib/syncConfig.ts`.
- Un document par code : `progressions/<SHA-256 de « prepa-civique: » + code>`. Le code n’est jamais envoyé ; seule son empreinte sert d’adresse.
- Données envoyées : flashcards, statistiques des questions, examens terminés, activité par jour, fiches lues. Ni nom, ni e-mail, ni identifiant d’appareil. L’examen en cours et la durée de la séance quotidienne restent propres à chaque appareil.
- Fusion sans perte (`mergeStates`) : révision de flashcard la plus récente, statistique de question la plus récente, réunion des examens et des fiches lues, maximum des compteurs journaliers. Une écriture concurrente est détectée (précondition `updateTime`) et la fusion est rejouée.
- Hors connexion, l’application fonctionne normalement ; la synchronisation reprend au retour du réseau.

## Sécurité

- Le code (60 bits aléatoires) fait office de clé : toute personne qui le connaît peut lire et modifier la progression correspondante. L’application le dit à l’utilisateur.
- Les règles `firestore.rules` interdisent de lister les documents, de les supprimer et d’écrire autre chose qu’une progression de moins de 500 ko.
- La clé d’API web Firebase et l’identifiant du projet sont publics par nature : ils figurent dans le site publié.

## Mettre en place un projet Firebase

1. Sur https://console.firebase.google.com, créer un projet (Google Analytics inutile).
2. Créer une base « Firestore Database » en mode production, de préférence dans une région européenne.
3. Dans l’onglet « Règles » de Firestore, coller le contenu de `firestore.rules` et publier.
4. Dans les paramètres du projet, ajouter une application Web (icône `</>`), puis reporter `projectId` et `apiKey` dans `src/lib/syncConfig.ts`.

Si ces deux valeurs sont vides, la synchronisation est désactivée et l’application ne fait aucun appel réseau.
