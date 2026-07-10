# Lightweight Baby

Lightweight Baby est un carnet d’entraînement mobile simple, local et direct. L’idée est volontairement minimaliste : créer tes plans, lancer ta séance, noter tes charges, puis regarder ton historique sans compte, sans publicité, sans cloud et sans friction.

Le nom est un clin d’œil au fameux “light weight baby” de Ronnie Coleman, mais l’app reste pensée comme un notebook sobre : juste toi, tes entraînements et ta progression.

## Mentalité

- **Local first** : les données restent sur ton téléphone avec SQLite.
- **Pas de compte** : aucune inscription, aucun backend à gérer.
- **Pas de pub** : l’app ne dépend pas de tracking ou de monétisation agressive.
- **Simple à utiliser** : créer un plan, suivre la séance, entrer les charges.
- **Portable** : exporter/importer un plan en JSON pour partager ou sauvegarder la structure.

## Fonctionnalités

- Créer plusieurs plans d’entraînement.
- Ajouter des journées, exercices, séries et répétitions cibles.
- Suivre une séance sans modifier le plan d’origine.
- Saisir les charges et répétitions par série.
- Consulter l’historique récent par exercice.
- Importer/exporter des plans en fichier JSON.
- Choisir l’unité principale `lb` ou `kg`.
- Basculer thème clair/sombre/système.
- Utiliser l’app en français ou en anglais.

## Installation Android depuis une release GitHub

1. Va dans l’onglet **Releases** du repo GitHub.
2. Télécharge le fichier `.apk` de la dernière release, par exemple `lightweight-baby-v0.1.1.apk`.
3. Sur ton téléphone Android, ouvre le fichier téléchargé.
4. Si Android bloque l’installation, autorise l’installation depuis cette source.
   - Le réglage ressemble souvent à **Installer des apps inconnues**.
   - Autorise ton navigateur ou ton gestionnaire de fichiers seulement pour cette installation.
5. Installe l’app.
6. Lance **Lightweight Baby**.
7. Choisis ton unité principale.
8. Crée ton premier plan ou importe le plan d’exemple.

> Important : une installation par APK ne reçoit pas les mises à jour automatiquement via le Play Store. Pour mettre à jour, télécharge et installe le nouvel APK depuis la prochaine release.

## Plan d’exemple

Le repo contient un plan importable :

```text
examples/lightweight-baby-starter-plan.training-plan.json
```

Dans l’app :

1. Ouvre **Concevoir un entraînement**.
2. Appuie sur **Importer**.
3. Sélectionne le fichier JSON.
4. Le plan importé devient disponible dans ta bibliothèque.

## Données locales

Une installation fraîche démarre vierge. Les bases SQLite locales, builds Android/iOS, APK, clés et caches sont exclus du repo via `.gitignore`.

Le fichier exporté d’un plan contient seulement :

- le nom du plan;
- les journées;
- les exercices;
- le nombre de séries;
- les répétitions cibles.

L’historique des séances et les charges réalisées ne sont pas exportés avec un plan.

## Développement

```bash
npm install
npm run start
```

Sur émulateur Android local :

```bash
npm run emulator
npm run start:emulator
npm run emulator:open
```

## Validation

```bash
npm run lint
npm run typecheck
npm test -- --runInBand
```

## Générer un APK de test

Le projet est configuré avec EAS pour produire un APK installable :

```bash
npx eas-cli build --platform android --profile preview
```

Le profil `preview` génère un APK Android installable directement sur un téléphone. Le profil `production` est réservé au Play Store et génère un Android App Bundle.

## Stack

- Expo Router + React Native + TypeScript
- `expo-sqlite` pour le stockage local offline
- `expo-document-picker`, `expo-file-system`, `expo-sharing` pour import/export
- Zod pour valider les entrées utilisateur et les fichiers importés
- Jest + React Native Testing Library pour les tests
- ESLint avec la configuration Expo

## Tests couverts

- Formatage et calculs d’entraînement : `__tests__/format.test.ts`
- Saisie d’une série, normalisation de charge et completion : `__tests__/SetRow.test.tsx`
- Liste, sélection active et import transactionnel des plans : `__tests__/plansRepository.test.ts`
- Export/import JSON versionné des plans : `__tests__/planTransfer.test.ts`

## Architecture

- `app/` : routes Expo Router, menu, bibliothèques, édition et séances.
- `src/db/` : migrations SQLite et repository local.
- `src/components/` : composants visuels et saisie des séries.
- `src/domain/` : types, validation, calculs et format portable des plans.
- `src/files/` : intégrations fichiers Expo pour import/export.
- `src/preferences.tsx` : thème système/clair/sombre et langue FR/EN.
