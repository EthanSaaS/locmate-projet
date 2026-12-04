---
id: COMPTA-ECRITURES-AUTOMATIQUES
titre: Les écritures se passent seules, à partir des opérations
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-DEUX-COMPTABILITES, COMPTA-CYCLE-LOYER, COMPTA-RAPPROCHEMENT, COMPTA-CONTROLES-MOIS]
sources: [maquette/src/lib/ledger.ts, maquette/src/data/types.ts, maquette/src/screens/ComptaHub.tsx]
---

# Les écritures se passent seules, à partir des opérations

> **En bref** : le gestionnaire ne saisit jamais de débit ni de crédit. Chaque écriture en partie double naît d'un fait réel : un paiement lu sur le relevé, une facture réglée, un reversement débité.

## Ce qu'il faut savoir
La **partie double** veut que chaque écriture débite un compte et en crédite un autre du même montant. Le total des débits égale toujours le total des crédits.

LocMate est pensé pour un gestionnaire non comptable : il suit des opérations et des documents. Les écritures se font en arrière-plan et restent consultables (« Écritures » dans le détail d'une opération).

**L'appel de loyer est un document, pas une écriture.** L'avis d'échéance ne crée rien en comptabilité. L'écriture naît au paiement.

**Rien n'est jamais supprimé.** Une erreur se corrige par une écriture corrective tracée (correction ou annulation), avec son motif et son auteur. La trace reste sur l'opération elle-même (historique) : pas de journal des corrections à part (décidé le 03/12/2026).

Chaque écriture porte un libellé explicite (« Loyer septembre 2026 reçu en octobre · … », « Paiement partiel loyer … »).

## Chiffres, délais, cas
| Fait | Écriture (débit / crédit) | Comptabilité |
|---|---|---|
| Loyer payé | 512100 / 467 du lot | Gestion, BQ |
| Paiement déclaré à la main | 511200 / 467 du lot | Gestion, OD |
| Facture payée depuis le compte de gestion | 467 du lot / 512100 | Gestion, BQ |
| Facture avancée par l'agence | 467 / 512 | Agence |
| Reversement au propriétaire | 467 du lot / 512100 | Gestion, BQ |
| Honoraires virés à l'agence | 467 de chaque lot / 512100 ; puis 411GESTION / 70602 + 44571 et 512 / 411GESTION | Gestion puis agence (VT, BQ) |
| Appel de fonds réglé | 512100 / 467 du lot | Gestion |
| Dépôt de garantie reçu | 512100 / 165 du bail | Gestion |
| Retenue sur dépôt | 165 du bail / 467 du lot | Gestion |
| Restitution du dépôt | 165 du bail / 512100 | Gestion |
| Liquidation de la TVA de l'agence | 44571 / 44566 + 44551 | Agence, OD |
| Ligne non reconnue | Aucune écriture : alerte « à identifier » | — |
| Correction : loyer réaffecté (mauvais locataire, lot, propriétaire ou mois) | 467 du lot d'origine / 467 du bon lot, jamais la banque (voir COMPTA-CORRECTIONS) | Gestion, OD |

## Dans LocMate
- Moteur : `useLedger` dans `maquette/src/lib/ledger.ts` (source unique du journal, des comptes et des exports).
- Contrôle « Écritures équilibrées » dans le rapprochement du mois (`useControls`, `maquette/src/screens/ComptaHub.tsx`).
- Écriture corrective : type `Correction` dans `maquette/src/data/types.ts` (« jamais de suppression, toujours une opération tracée »).
