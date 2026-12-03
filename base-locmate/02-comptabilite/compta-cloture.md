---
id: COMPTA-CLOTURE
titre: Clôture du mois et clôture de l'exercice
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-CONTROLES-MOIS, COMPTA-RELEVES-PROPRIETAIRES, COMPTA-EXPORTS-CABINET]
sources: [maquette/src/lib/annual.ts, maquette/src/lib/compta.test.ts, maquette/src/ui/AccountDocs.tsx, maquette/src/store/store.ts, maquette/src/screens/FinanceHome.tsx, maquette/src/lib/financeDocs.ts]
---

# Clôture du mois et clôture de l'exercice

> **En bref** : le mois se « clôture » en validant son rapprochement, sans rien figer. L'exercice, lui, se clôture après décembre : il verrouille l'année et reprend les soldes au 1er janvier (les à-nouveaux).

## Ce qu'il faut savoir
**Clôture du mois.** Valider le rapprochement du mois enregistre qui, quand et combien d'écritures. Les comptes restent ouverts : « ce qui n'est pas lettré reste en alerte et sera lettré au relevé suivant, avec son libellé. » Le **lettrage** relie une écriture à son règlement. L'accueil Finances affiche alors le bilan du mois (« Rien n'a empêché la clôture. », « Reporté sur le mois suivant »).

**Corriger un mois déjà validé.** Une erreur sur un mois validé (mauvais locataire, mauvais propriétaire ou mauvais montant) se corrige sur le mois en cours : l'écriture corrective porte « corrige <mois> » et apparaît sur une ligne à part du relevé de gestion suivant. Le mois validé et les documents déjà envoyés ne changent pas. Décidé le 03/12/2026.

**Clôture de l'exercice.** Elle se fait après celle de décembre. Elle verrouille les écritures de l'année et reprend les soldes sur l'exercice suivant. Un document « Clôture AAAA · à-nouveaux au 1er janvier AAAA+1 » est généré.

**Les à-nouveaux** sont les soldes repris au 1er janvier :
- comptes des lots (disponible de chaque lot non nul) ;
- dépôts de garantie détenus (baux actifs ou en préavis, plus les restitutions non encore faites) ;
- locataires débiteurs ;
- fournisseurs à payer ;
- compte d'attente : mouvements non affectés, « à régulariser avant la clôture ».

## Chiffres, délais, cas
Test des à-nouveaux : lot A disponible 1 200 €, lot B à 0 €, un bail actif avec 3 000 € de dépôt, un locataire qui a payé 400 € sur 1 000 €, une facture de 300 € à payer, une ligne non identifiée de 50 €.

| À-nouveau | Montant |
|---|---|
| Comptes des lots (1 lot repris) | 1 200 € |
| Dépôts de garantie | 3 000 € |
| Locataires débiteurs | 600 € |
| Fournisseurs à payer | 300 € |
| Compte d'attente | 50 € |

## Dans LocMate
- Carte de l'exercice (« Clôturer l'exercice 2026 », « Exercice en cours » / « Exercice clôturé ») : `YearEndCard` dans `maquette/src/ui/AccountDocs.tsx`.
- Calcul : `yearEnd` dans `maquette/src/lib/annual.ts` ; test « À-nouveaux » dans `maquette/src/lib/compta.test.ts` ; document `yearEndHtml` (`maquette/src/lib/financeDocs.ts`).
- Actions `closePeriod`, `closeYear` (« Exercices clôturés : écritures verrouillées, à-nouveaux repris sur l'exercice suivant ») : `maquette/src/store/store.ts`.

## À trancher
- Rythme de clôture : mensuel par défaut, ou trimestriel selon le compte rendu de gestion ? Question ouverte depuis le 29/10/2026.
