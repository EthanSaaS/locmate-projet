---
id: COMPTA-DEUX-COMPTABILITES
titre: Deux comptabilités séparées, gestion et agence, et leur plan de comptes
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-FONDS-DE-TIERS, COMPTA-COMPTE-DU-LOT, COMPTA-ECRITURES-AUTOMATIQUES, COMPTA-EXPORTS-CABINET]
sources: [maquette/src/lib/ledger.ts, maquette/src/lib/exports.ts, maquette/src/screens/AccountantPortal.tsx, maquette/src/screens/Compta.tsx]
---

# Deux comptabilités séparées, gestion et agence, et leur plan de comptes

> **En bref** : LocMate tient une comptabilité de gestion (l'argent des propriétaires et des locataires) et une comptabilité de l'agence (ses honoraires, sa TVA, ses avances). Le système a été revu avec le cabinet comptable le 26/11/2026.

## Ce qu'il faut savoir
**Comptabilité de gestion.** Elle suit les fonds de tiers. Un seul compte par lot (467 + lot), un compte par dépôt de garantie (165 + bail), et la banque de gestion (512100).

**Comptabilité de l'agence.** Elle suit ce que gagne et dépense l'agence : honoraires, TVA, frais bancaires, avances faites pour un propriétaire.

Un même numéro de compte (512, 467) peut exister dans les deux. Il n'est **jamais additionné** d'une comptabilité à l'autre, même dans la balance exportée.

**Ce qu'il n'y a pas en gestion** : ni 411 (client locataire), ni 419, ni 401 (fournisseur), ni 471 (compte d'attente). Ce que doit un locataire se suit par ses échéances, hors écritures. Une facture n'entre qu'au paiement. Une ligne bancaire non reconnue reste en alerte, sans écriture.

**Journaux.** Un journal regroupe les écritures d'un même type. Gestion : BQ (banque) et OD (opérations diverses). Agence : AC (achats), VT (ventes), BQ, OD, CA (caisse). BQ est choisi dès qu'une banque bouge, sinon OD.

## Chiffres, délais, cas
| Comptabilité | Compte | Libellé |
|---|---|---|
| Gestion | 512100 | Banque de gestion |
| Gestion | 467 + lot | Propriétaire · immeuble · lot (un seul compte par lot) |
| Gestion | 165 + bail | Dépôt de garantie gardé par l'agence |
| Gestion | 511200 | Paiements déclarés, à confirmer par relevé (à valider) |
| Agence | 512 | Banque de l'agence |
| Agence | 411GESTION | Clients divers gestion : une écriture globale par virement d'honoraires |
| Agence | 411 + client | Client des honoraires de location (preneur ou bailleur, à confirmer) |
| Agence | 467 | Avances faites pour le compte des propriétaires |
| Agence | 70601 / 70602 / 70603 | Honoraires de location / de gestion / Boni sur désistement d'un candidat |
| Agence | 708 | Pénalités de retard |
| Agence | 44571 / 44566 / 44551 | TVA collectée sur honoraires / déductible / à décaisser |
| Agence | 627 | Frais bancaires |

## Dans LocMate
- Plan affiché dans « Plan des comptes et documents du cabinet » et dans l'espace du cabinet : `CHART` et `ACCOUNTS` de `maquette/src/lib/ledger.ts`.
- Mention visible sur le portail : « Gestion : journaux BQ et OD · agence : AC, VT, BQ, OD, CA · libellé explicite sur chaque écriture · TVA uniquement côté agence, sur les honoraires · pas de 411, 419, 401 ni 471 en gestion. » (`maquette/src/screens/AccountantPortal.tsx`).
- Balance par comptabilité : `balanceFile` dans `maquette/src/lib/exports.ts`.

## À trancher
- Compte 511200 des paiements déclarés : libellé marqué « (à valider) ».
- Compte 411 des honoraires de location : client = preneur ou bailleur, « à confirmer ».
