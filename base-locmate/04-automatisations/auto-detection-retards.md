---
id: AUTO-DETECTION-RETARDS
titre: Détecter les loyers en retard
rubrique: 04-automatisations
statut: acquis
mis_a_jour: 2026-11-27
liens: [AUTO-RELANCES-LOYERS, AUTO-RELEVE-A-IMPORTER, PROC-RELANCES-IMPAYES]
sources: [maquette/src/store/store.ts, maquette/src/lib/finance.ts, maquette/src/lib/relances.ts]
---

# Détecter les loyers en retard

> **En bref** : chaque jour, LocMate signale toute échéance non soldée 5 jours après sa date. C'est le point de départ des relances.

## Ce qu'il faut savoir
**Déclencheur.** Chaque jour à 07:15.

**Ce que LocMate fait.** Repère les échéances non soldées 5 jours après leur date d'exigibilité. Calcule pour chaque locataire le montant dû, le nombre de jours de retard depuis l'échéance la plus ancienne et le prochain niveau de relance.

**Garde-fou.** Pas de conclusion d'impayé tant que le relevé couvrant la date n'est pas importé (« en attente du relevé »). Un paiement au mois accepté, ou un paiement hors rythme en attente de décision, n'est pas compté comme retard à relancer.

## Dans LocMate
Finances › Accueil (qui est en retard et où en est sa relance), Loyers ; automatisation « Détection des retards » (Automatique).
Fichiers : `maquette/src/lib/relances.ts` (`relanceState`), `maquette/src/lib/finance.ts` (`statusOf`, `daysLate`), `initialAutomations` dans `maquette/src/store/store.ts`.
