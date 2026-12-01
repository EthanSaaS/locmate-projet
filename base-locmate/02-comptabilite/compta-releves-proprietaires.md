---
id: COMPTA-RELEVES-PROPRIETAIRES
titre: Relevés de gestion du propriétaire, du mois à l'année
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-REVERSEMENTS, COMPTA-COMPTE-DU-LOT, COMPTA-CLOTURE, COMPTA-RELEVES-PROPRIETAIRES]
sources: [maquette/src/lib/annual.ts, maquette/src/lib/financeDocs.ts, maquette/src/lib/compta.test.ts, maquette/src/data/types.ts]
---

# Relevés de gestion du propriétaire, du mois à l'année

> **En bref** : le relevé de gestion (ou compte rendu de gestion) dit au propriétaire ce qui a été encaissé, retenu et reversé pour ses biens. Il existe au mois, au trimestre et à l'année, toujours avec les mêmes calculs.

## Ce qu'il faut savoir
**Mensuel.** Un bien : le bien et son bail en haut, le dépôt de garantie à part, les mouvements du mois, le net à reverser en bas (en vert). Plusieurs biens : une page de récapitulatif, puis le détail bien par bien. Un loyer non reçu est signalé (« pas encore reçus · reversés dès réception »).

**Trimestriel.** Choisi par mandat (« Relevé envoyé : Chaque mois / Chaque trimestre »). Il est établi **à la fin du trimestre** : c'est toujours le dernier trimestre terminé. Il additionne les relevés mensuels.

**Annuel.** Le récapitulatif annuel existe dans tous les cas. Il sert de base aux déclarations du propriétaire, à valider avec son conseiller. Les dépôts de garantie y figurent à part : ce ne sont pas des revenus.

Colonnes du trimestriel et de l'annuel : Loyers, Provisions de charges, Honoraires, Charges et travaux, Net, Dépôt détenu.

## Chiffres, délais, cas
Test annuel : loyer 1 000 € + 100 € de charges payés en septembre et octobre 2026, mandat 6 %, plomberie 240 €, dépôt 3 000 €.

| Loyers | Provisions de charges | Honoraires | Charges et travaux | Net | Dépôt détenu |
|---|---|---|---|---|---|
| 2 000 € | 200 € | 120 € | 240 € | 1 640 € | 3 000 € |

Test trimestriel (T3 2026, trois loyers de 1 000 €) : loyers 3 000 €, honoraires 180 €, net 2 820 €. Trimestre de août 2026 = juillet, août, septembre ; janvier 2026 = « 1er trimestre 2026 ».

## Dans LocMate
- Finances › Propriétaires › « Relevés de gestion » (Mois / Trimestre / Année) et fiche du propriétaire ; choix du rythme dans `maquette/src/screens/Moteur.tsx`.
- Calculs : `ownerYear`, `ownerQuarter`, `closedQuarter`, `ownerMonthDetail`, `ownerPeriodDetail` dans `maquette/src/lib/annual.ts`.
- Documents : `ownerStatementHtml`, `ownerMonthStatementHtml`, `ownerPeriodStatementHtml`, `ownerYearHtml` dans `maquette/src/lib/financeDocs.ts`.
- Rythme : `Mandate.statementRhythm` dans `maquette/src/data/types.ts`.
