---
id: PROC-ENCAISSEMENT-LOYERS
titre: Constater qu'un loyer est payé
rubrique: 03-process-metier
statut: acquis
mis_a_jour: 2026-11-27
liens: [AUTO-RAPPROCHEMENT-RELEVE, AUTO-QUITTANCES, PROC-RELANCES-IMPAYES, COMPTA-RAPPROCHEMENT]
sources: [maquette/src/store/store.ts, maquette/src/lib/reconcile.ts, maquette/src/lib/statements.ts, maquette/src/screens/Essentiel.tsx, mémoire project-locmate (v10, 2026-10-16)]
---

# Constater qu'un loyer est payé

> **En bref** : un loyer est payé quand le relevé bancaire importé le montre. L'agence importe ses relevés ; LocMate rapproche les virements des échéances et impute chaque paiement au mois le plus ancien encore ouvert.

## Ce qu'il faut savoir
Il n'y a pas de connexion bancaire : l'agence importe le relevé du compte mandant (CAMT.053, MT940 ou CSV), chaque jour, chaque semaine ou chaque mois.

Un paiement peut être déclaré à la main (chèque, espèces, virement annoncé). Il reste « à confirmer au prochain relevé ».

Un paiement solde d'abord le mois le plus ancien encore ouvert du locataire, puis les suivants.

Un loyer payé autrement que prévu au bail (par exemple un mois payé sur un avis trimestriel) est signalé sur la ligne du relevé. L'agence choisit : garder l'avis et relancer le solde, ou accepter le paiement au mois pour cet avis.

Le locataire est prévenu : « Paiement enregistré ».

## Chiffres, délais, cas
| Statut d'une échéance | Règle |
|---|---|
| Payée | Réglé ≥ appelé |
| Partielle | Réglé > 0 mais < appelé |
| À venir | Rien de réglé, date pas encore passée |
| En retard | Rien de réglé, date passée |

## Dans LocMate
Finances › Accueil (« Ce qui demande votre attention », enregistrement d'un règlement), Opérations, Loyers.
Fichiers : `maquette/src/lib/reconcile.ts`, `maquette/src/lib/statements.ts`, `maquette/src/lib/finance.ts` (`statusOf`), fonction `applyMatch` et actions `recordPayment`, `setArrangement` dans `maquette/src/store/store.ts`.
