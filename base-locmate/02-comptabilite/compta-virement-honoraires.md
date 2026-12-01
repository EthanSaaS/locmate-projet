---
id: COMPTA-VIREMENT-HONORAIRES
titre: Le virement des honoraires crée la facture de l'agence
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-HONORAIRES-GESTION, COMPTA-FONDS-DE-TIERS, COMPTA-TVA-DECLARATION, DOC-DOCUMENTS-PROPRIETAIRE]
sources: [maquette/src/lib/ledger.ts, maquette/src/screens/AgencyIncome.tsx, maquette/src/lib/financeDocs.ts, maquette/src/data/accounting.ts]
---

# Le virement des honoraires crée la facture de l'agence

> **En bref** : chaque mois, l'agence vire ses honoraires du compte mandant vers son propre compte. Une seule facture globale du mois (HON-AAAA-MM) accompagne ce virement : son total égale le montant viré.

## Ce qu'il faut savoir
Les honoraires restent sur le compte mandant tant qu'ils ne sont pas virés. Le solde des comptes 467 les met en évidence.

**Une facture globale par mois**, une ligne par mandat (propriétaire, mandat, nombre de biens, HT, TVA, TTC). Pas de facture par propriétaire : décision de l'utilisateur du 25/11/2026.

**Parcours** :
1. LocMate calcule le total du mois.
2. L'agence saisit le virement dans sa banque, puis le note dans LocMate (« Transfert noté »).
3. Au relevé suivant, la ligne de débit du même montant confirme le transfert (« Virement confirmé par le relevé »).

**Côté gestion**, le virement débite le 467 de chaque lot de ses propres honoraires. **Côté agence**, une seule écriture globale : 411GESTION au débit, 70602 (HT) et 44571 (TVA) au crédit, puis l'encaissement en banque. Le détail par propriétaire et par lot reste en gestion, justifié par la feuille récapitulative.

## Chiffres, délais, cas
| Élément | Valeur |
|---|---|
| Numéro de facture | HON-2026-10 (période) |
| Date d'émission dans la démo | le 15 du mois |
| Mention | « Facture acquittée par prélèvement sur le compte mandant » |
| Contrôle | « Total de la facture = montant du virement » |

## Dans LocMate
- Finances › Fin de mois › « Honoraires de gestion », encart « Honoraires de gestion du mois », bouton « PDF » : `feesInvoiceHtml` (`maquette/src/lib/financeDocs.ts`), branché dans `maquette/src/screens/AgencyIncome.tsx`.
- Écritures : branche `honoraires` de `maquette/src/lib/ledger.ts`.
- Transfert : type `FeeTransfer` (`transmis` → `confirme`) dans `maquette/src/data/accounting.ts`.
- Contrôle « Honoraires de gestion du mois » du rapprochement du mois.
