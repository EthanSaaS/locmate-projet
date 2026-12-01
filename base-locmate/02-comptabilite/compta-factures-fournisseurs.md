---
id: COMPTA-FACTURES-FOURNISSEURS
titre: Factures fournisseurs, qui supporte et qui paie
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-APPELS-DE-FONDS, COMPTA-REPARTITION-IMMEUBLE, COMPTA-COMPTE-DU-LOT, COMPTA-TVA-DECLARATION]
sources: [maquette/src/data/accounting.ts, maquette/src/lib/ledger.ts, maquette/src/store/store.ts, maquette/src/screens/ComptaHub.tsx]
---

# Factures fournisseurs, qui supporte et qui paie

> **En bref** : chaque facture répond à deux questions distinctes : qui supporte la dépense (propriétaire, locataire, agence) et qui la règle tout de suite (compte du lot, avance de l'agence, propriétaire lui-même).

## Ce qu'il faut savoir
**Supportée par** :
- Propriétaire : déduite de son reversement.
- Locataire (charges récupérables) : elle n'entre pas en gestion, pas de refacturation par écriture.
- Agence : ce sont ses frais propres, avec TVA déductible.

**Réglée par** :
- Compte du lot (fonds mandant).
- Avance de l'agence, depuis sa propre banque (467 côté agence jusqu'au remboursement).
- Payée par le propriétaire lui-même.

**Pas de compte fournisseur (401).** Une facture ne crée aucune écriture tant qu'elle n'est pas payée. Payée depuis le compte de gestion, elle va directement au 467 du lot.

**Statuts** : À vérifier, À payer, Partiellement payée, Payée, En anomalie. Le règlement est reconnu sur le relevé (fournisseur + montant).

Si l'agence avance la facture, ou si le solde du lot ne suffit pas, LocMate **prépare un appel de fonds** (voir COMPTA-APPELS-DE-FONDS).

Chaque facture doit avoir sa pièce justificative (le PDF). Une facture sans pièce est signalée.

## Chiffres, délais, cas
| Catégories proposées |
|---|
| Plomberie, Chauffage et climatisation, Électricité, Serrurerie, Menuiserie, Entretien courant, Ascenseur, Énergie (parties communes), Travaux, Frais de copropriété, Autre |

## Dans LocMate
- Type `SupplierInvoice` (`payer`, `funds`), libellés `BEARER_LABEL`, `FUNDS_LABEL`, `INVOICE_STATUS` : `maquette/src/data/accounting.ts`.
- Import de facture (« Facture comptabilisée… compte du lot à jour ») : `InvoiceImport` dans `maquette/src/screens/ComptaHub.tsx` ; logique `addInvoice` dans `maquette/src/store/store.ts`.
- Écritures : section « Factures fournisseurs » de `maquette/src/lib/ledger.ts`.
- Signalements : « facture sans justificatif », « facture à vérifier (numéro, TVA ou anomalie) », « dépense sans propriétaire associé », « facture échue non payée ».
