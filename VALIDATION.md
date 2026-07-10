# Validation

## Commandes automatisées

```bash
npm run lint
npm run typecheck
npm test -- --runInBand
npx expo install --check
```

## Dernier résultat

- ESLint Expo : réussi.
- TypeScript strict : réussi.
- Jest : 4 suites, 11 tests réussis.
- Dépendances Expo : à jour selon la carte locale SDK 54.
- APK release local : généré avec Gradle.
- APK installé et lancé sur l’émulateur Android `emulator-5554`.
- Premier lancement propre testé après `pm clear`.
- Onboarding validé jusqu’au menu principal.
- Aucun `FATAL EXCEPTION`, `NoSuchMethodError` ou crash React Native dans `logcat`.

## Correctif crash Android

Le crash de la release `0.1.0` venait d’une résolution npm incompatible :

- `@expo/vector-icons@15.1.1`
- `expo-font@57.0.0`
- `expo-modules-core@3.0.30`

Le runtime Android lançait :

```text
java.lang.NoSuchMethodError: No static method getDirectConverter(...)
```

Correction appliquée dans `0.1.1` :

- `@expo/vector-icons@15.0.3`
- `expo-font@14.0.12`

## Couverture actuelle

- Calculs de volume, historique et formatage.
- Saisie d’une série, normalisation de charge et completion.
- Liste de plans, plan actif et import transactionnel.
- Sérialisation, validation, rejet de fichier invalide et nommage d’export JSON.

## Validation manuelle recommandée

- Onboarding : choix de l’unité principale.
- Création de plan : journées, exercices, séries et répétitions cibles.
- Suivi de séance : saisie de charges, completion de séries, fin de séance.
- Historique : dernières performances visibles par exercice.
- Import/export : exporter un plan, le réimporter et vérifier la structure.
- Réglages : thème clair/sombre/système, langue FR/EN, unité principale.

## Package Android

APK généré localement :

```text
release/lightweight-baby-v0.1.1.apk
```

SHA-256 :

```text
ea8b7abb5240912b3371399622c101f0fdd39808ab845cd5b0ec1084e5b63a64
```
