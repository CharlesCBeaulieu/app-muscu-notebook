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
release/lightweight-baby-v0.1.0.apk
```

SHA-256 :

```text
16c05d7b5f8f6fff9a490b890ee2ce5f4c40c1a84abb9492e3b5c02b0f67d5b0
```
