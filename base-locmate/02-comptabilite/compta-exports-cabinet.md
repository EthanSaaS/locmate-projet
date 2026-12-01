---
id: COMPTA-EXPORTS-CABINET
titre: Documents et exports pour l'expert-comptable
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-PORTAIL-COMPTABLE, COMPTA-DEUX-COMPTABILITES, COMPTA-COMPTE-DU-LOT, COMPTA-JUSTIFICATION-MANDANT]
sources: [maquette/src/lib/exports.ts, maquette/src/screens/FinanceLots.tsx, maquette/src/screens/ComptaHub.tsx, maquette/src/lib/financeDocs.ts]
---

# Documents et exports pour l'expert-comptable

> **En bref** : le cabinet demande trois documents : la balance des lots, le grand livre et l'état de rapprochement bancaire. LocMate les produit en PDF, et exporte les écritures au format du logiciel du cabinet.

## Ce qu'il faut savoir
**Les trois documents du cabinet**, tenus par lot :
1. **Balance des lots** : solde de chaque compte 467 de lot (encaissé, honoraires, charges, reversé, disponible, dépôt).
2. **Grand livre** : toutes les écritures du 467 de chaque lot (journaux BQ et OD), avec leurs libellés et le solde de chaque compte.
3. **État de rapprochement bancaire** : solde du relevé, solde attendu, écart et lignes non lettrées en alerte.

Viennent ensuite le récapitulatif des honoraires de gestion (HT, TVA, TTC par lot), le relevé du compte bancaire de gestion et le relevé de gestion d'un propriétaire.

**Exports d'écritures**, tous tirés du même moteur :

| Format | Contenu |
|---|---|
| FEC | Fichier des écritures comptables (structure standard, lu par la plupart des logiciels) |
| ACD · ComptaExpert | CSV point-virgule |
| Quadra · Cegid | Format ASCII Quadratus, largeur fixe |
| Sage 100 | CSV |
| Pennylane | CSV |
| Dext | Index des pièces justificatives et envoi des PDF |
| Excel | Écritures lisibles dans un tableur |

S'y ajoutent : balance, grand livre, grand livre par lot (chaque écriture avec son lot et son bail), relevés bancaires avec affectation, index des pièces (« MANQUANT » si le PDF manque).

Pour les logiciels, un compte de tiers détaillé (467 + lot, par exemple) est découpé en compte général (467000) + compte auxiliaire (le compte détaillé).

Les gabarits d'import restent à valider avec chaque éditeur.

## Dans LocMate
- Finances › Fin de mois › « Documents pour le comptable » : `AccountantDocs` (`maquette/src/screens/ComptaHub.tsx`), liste `useAccountantDocs` (« Cabinet · document 1 sur 3 »…) dans `maquette/src/screens/FinanceLots.tsx`.
- Formats : `SOFTWARE`, `entriesFile`, `balanceFile`, `ledgerByLotFile`, `invoicesIndex`, `statementFile` dans `maquette/src/lib/exports.ts`.
- PDF : `balanceLotsHtml`, `grandLivreLotsHtml`, `reconciliationHtml`, `feesRecapHtml`, `bankStatementHtml` dans `maquette/src/lib/financeDocs.ts`.
- Exports de fichiers réservés à l'offre Connecter (`accountant_portal`).
