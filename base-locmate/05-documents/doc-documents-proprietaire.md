---
id: DOC-DOCUMENTS-PROPRIETAIRE
titre: Les documents remis au propriétaire
rubrique: 05-documents
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-RELEVES-PROPRIETAIRES, COMPTA-APPELS-DE-FONDS, COMPTA-HONORAIRES-GESTION, DOC-MISE-EN-PAGE]
sources: [maquette/src/lib/financeDocs.ts, maquette/src/screens/FinanceLots.tsx, maquette/src/screens/Argent.tsx]
---

# Les documents remis au propriétaire

> **En bref** : le propriétaire reçoit son relevé de gestion (mensuel, trimestriel ou annuel), les lettres d'appel de fonds quand le compte de son bien ne suffit pas, et un récapitulatif annuel pour ses déclarations. La logique comptable est décrite dans la rubrique comptabilité.

## Ce qu'il faut savoir
**Relevé de gestion** : un bien sur une page (le bien et son bail en haut, le dépôt de garantie à part, les mouvements du mois, le net à reverser en bas). Plusieurs biens : une première page de récapitulatif du mois, puis le détail bien par bien. Versions trimestrielle et annuelle : même présentation, mouvements regroupés mois par mois.

**Lettre d'appel de fonds** (modèle validé sur le canvas) : une lettre par appel. Titre selon le motif (« Remboursement d'une facture avancée », « Facture à régler pour votre bien », « Provision pour travaux »), deux phrases qui expliquent pourquoi, montant en grand avec le détail HT, TVA, TTC, date limite seulement si la facture a une échéance, « Comment régler » (compte mandant, référence), « La facture », signature du gestionnaire. Le « PDF du mois » est un récapitulatif interne par statut : « Ce récapitulatif reste à l'agence : il n'est jamais envoyé au propriétaire. »

**Récapitulatif annuel** : loyers encaissés, honoraires, charges et travaux, net, dépôt détenu, par bien. Rappel : les dépôts de garantie ne sont pas des revenus ; leur traitement fiscal est à voir avec le conseiller du propriétaire.

**Facture des honoraires de gestion** : document de l'agence (une ligne par mandat, HT, TVA 20 %, TTC), « acquittée par prélèvement sur le compte mandant ».

## Dans LocMate
- Documents : `ownerStatementHtml`, `ownerPeriodStatementHtml`, `fundCallsHtml`, `ownerYearHtml`, `feesInvoiceHtml` dans `maquette/src/lib/financeDocs.ts`.
- Écrans : Argent › Propriétaires › « Relevés de gestion » ; Argent › Loyers › « Appels de fonds » (boutons « PDF » et « PDF du mois ») : `maquette/src/screens/Argent.tsx`, `maquette/src/screens/FinanceLots.tsx`.
