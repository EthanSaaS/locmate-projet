---
id: COMPTA-TVA-DECLARATION
titre: TVA de la période, vérifier, valider, déclarer
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-TVA-DEUX-FLUX, COMPTA-REVENUS-AGENCE, COMPTA-CONTROLES-MOIS, COMPTA-FACTURES-FOURNISSEURS]
sources: [maquette/src/lib/vatReturn.ts, maquette/src/screens/VatCenter.tsx, maquette/src/lib/ledger.ts, maquette/src/data/accounting.ts]
---

# TVA de la période, vérifier, valider, déclarer

> **En bref** : LocMate calcule la TVA nette de l'agence chaque mois (collectée sur ses honoraires − déductible sur ses frais). L'agence vérifie, valide, puis déclare et paie elle-même auprès de l'administration fiscale.

## Ce qu'il faut savoir
**TVA de l'agence** = TVA collectée − TVA déductible.
- Collectée : sur les honoraires de gestion (selon le taux de chaque mandat), de location, les frais de bail et le suivi de travaux, à 20 %.
- Déductible : la TVA des factures payées par l'agence elle-même dans la période.

**Trois étapes** : 1 · Vérifier → 2 · Valider → 3 · Déclarer.
- Valider passe l'écriture de liquidation (44571 / 44566 + 44551) et valide le contrôle TVA du mois.
- Déclarer se fait hors LocMate : « LocMate prépare le montant ; la déclaration se fait auprès de l'administration fiscale. »

**Montant figé.** Le montant validé ne bouge plus. Si de nouveaux encaissements changent le calcul, LocMate affiche « Montant modifié depuis la validation » et propose une nouvelle validation.

**TVA des propriétaires** (locaux taxables seulement) : TVA sur les loyers − TVA des factures qui leur sont imputées. Chaque propriétaire déclare la sienne ; LocMate prépare et exporte son récapitulatif.

**Points signalés**, non bloquants pour l'agence : régime de TVA à vérifier, numéro de TVA du propriétaire non renseigné, facture dont la TVA n'a pas été lue.

## Dans LocMate
- Finances › Fin de mois › « Honoraires de gestion » (la TVA de l'agence y est validée et déclarée) ; composants `VatAgency` et `VatOwners` dans `maquette/src/screens/VatCenter.tsx`.
- Calcul : `useVatReturn` dans `maquette/src/lib/vatReturn.ts` (taux `AGENCY_VAT_RATE` = 20).
- Statuts `validee` → `declaree` : type `VatReturn` dans `maquette/src/data/accounting.ts` ; écriture : section 6 de `maquette/src/lib/ledger.ts`.
- Export CSV pour le comptable : `exportAgencyVat`.

## À trancher
- TVA sur les pénalités de retard (compte 708) : point resté ouvert avec le cabinet le 23/11/2026.
