---
id: PROC-RESTITUTION-DEPOT
titre: Restituer le dépôt de garantie
rubrique: 03-process-metier
statut: acquis
mis_a_jour: 2026-11-27
liens: [AUTO-RAPPELS-DEPOT, PROC-ETAT-DES-LIEUX, PROC-SORTIE-LOCATAIRE, DOC-DECOMPTE-DEPOT, COMPTA-DEPOTS-GARANTIE]
sources: [maquette/src/lib/deposits.ts, maquette/src/ui/Deposit.tsx, maquette/src/data/reminders.ts, maquette/src/store/store.ts]
---

# Restituer le dépôt de garantie

> **En bref** : après le départ, LocMate prépare le décompte du dépôt avec les retenues proposées (loyers dus, dégradations de l'état des lieux de sortie). L'agent chiffre et valide, envoie le décompte, puis fait le virement dans sa banque ; le relevé le confirme.

## Ce qu'il faut savoir
Retenues proposées automatiquement :
- les loyers et charges restant dus, au montant exact ;
- chaque dégradation de l'état des lieux de sortie, à chiffrer (devis ou facture) ou à retirer.

L'agent peut ajouter une régularisation des charges ou une autre retenue. Les retenues sont comparées à l'état des lieux d'entrée.

Montant restitué = dépôt détenu − retenues. Si les retenues dépassent le dépôt, le décompte indique le reste à la charge du locataire.

À l'envoi, le locataire reçoit le décompte dans « Mon compte » et le propriétaire est prévenu. Le document est rangé dans le bien.

LocMate n'exécute aucun virement. L'agence fait la restitution dans sa banque et la saisit ; le prochain relevé la confirme. Le locataire est informé du virement.

## Chiffres, délais, cas
| Cas | Date limite de restitution |
|---|---|
| Bail CIM 2025 (secteur libre) | Deux mois au plus après la remise des clés |
| Autres régimes | Délai indicatif de deux mois |

| Rappel (famille dépôts) | Moment | Destinataire |
|---|---|---|
| Préparer le décompte à la sortie | À la sortie | Agence |
| Rappel : date limite dans 15 jours | J+45 | Agence |
| Dernier rappel : date limite dans 3 jours | J+57 | Agence |
| Locataire informé à l'envoi du décompte | À l'envoi | Locataire |

## Dans LocMate
Finances › Loyers › Dépôts de garantie (à restituer, puis registre des dépôts détenus) ; Planning (date limite « Restitution du dépôt de garantie »).
Fichiers : `maquette/src/lib/deposits.ts` (`depositDeadline`, `proposeDeductions`, `refundOf`), `maquette/src/ui/Deposit.tsx`, actions `saveDepositSettlement`, `sendDepositSettlement`, `markDepositRefunded` dans `maquette/src/store/store.ts`.
