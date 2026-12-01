---
id: AUTO-RELEVE-A-IMPORTER
titre: Prévoir le prochain relevé bancaire et retenir les relances
rubrique: 04-automatisations
statut: acquis
mis_a_jour: 2026-11-27
liens: [AUTO-RAPPROCHEMENT-RELEVE, AUTO-RELANCES-LOYERS, AUTO-DETECTION-RETARDS]
sources: [maquette/src/lib/statements.ts, maquette/src/lib/relances.ts, mémoire project-locmate (v52, 2026-10-30)]
---

# Prévoir le prochain relevé bancaire et retenir les relances

> **En bref** : selon le rythme d'import choisi par l'agence, LocMate prévoit la date du prochain relevé, affiche « Relevé à importer » s'il manque, et ne relance aucun loyer au-delà de la période couverte.

## Ce qu'il faut savoir
**Déclencheur.** Le rythme réglé (chaque jour, chaque semaine, chaque mois) et la fin du dernier relevé importé du compte mandant.

**Ce que LocMate fait.** Calcule la période couverte et le prochain import attendu (fin du dernier relevé + 1, 7 ou 31 jours). Signale un relevé en retard.

**Garde-fou.** Tant que le relevé couvrant une date n'est pas importé, LocMate ne conclut pas à un impayé : la relance attend (« en attente du relevé »).

## Dans LocMate
Carte « Relevé à importer » dans Finances ; Paramètres › Relances et automatisations (rythme des relevés).
Fichiers : `maquette/src/lib/statements.ts` (`statementCoverage`), `maquette/src/lib/relances.ts`.
