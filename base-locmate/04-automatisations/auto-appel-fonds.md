---
id: AUTO-APPEL-FONDS
titre: Préparer un appel de fonds quand un bien ne peut pas payer sa facture
rubrique: 04-automatisations
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-APPELS-DE-FONDS, AUTO-RELANCES-APPELS-FONDS]
sources: [maquette/src/store/store.ts]
---

# Préparer un appel de fonds quand un bien ne peut pas payer sa facture

> **En bref** : à l'enregistrement d'une facture fournisseur, LocMate vérifie si le solde du bien la couvre. Sinon, il prépare un appel de fonds au propriétaire, qui attend la validation de l'agence.

## Ce qu'il faut savoir
**Déclencheur.** L'enregistrement d'une facture fournisseur à la charge du propriétaire (ou d'une facture commune de l'immeuble, répartie sur les lots).

**Ce que LocMate fait.** Compare la facture (ou la quote-part) au solde disponible du bien. Si le solde manque, ou si l'agence avance la somme, il crée un appel de fonds pour la différence, avec sa référence et son motif.

**Garde-fou.** L'appel est créé « à valider » : il n'est jamais envoyé sans validation. L'agence peut l'annuler.

## Dans LocMate
Finances › Opérations › Factures ; raccourci « Appels de fonds ».
Fichiers : action `addInvoice` et fonction `addSplitInvoice` dans `maquette/src/store/store.ts`.
