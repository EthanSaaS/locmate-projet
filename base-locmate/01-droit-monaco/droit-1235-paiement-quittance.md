---
id: DROIT-1235-PAIEMENT-QUITTANCE
titre: Loyer payable d'avance et quittance gratuite
rubrique: 01-droit-monaco
statut: acquis
mis_a_jour: 2026-11-27
liens: [DOC-QUITTANCE, DOC-AVIS-ECHEANCE, DROIT-POINTS-OUVERTS]
sources: [maquette/src/data/legal.ts, maquette/src/ui/LeasePrint.tsx, maquette/src/lib/financeDocs.ts]
---

# Loyer payable d'avance et quittance gratuite

> **En bref** : en loi n° 1.235, loyer et charges se paient d'avance, au mois ou au trimestre. La quittance est gratuite et distingue le loyer des charges.

## Ce qu'il faut savoir
**Paiement d'avance** (art. 17) : le loyer et les charges sont payables d'avance, au mois ou au trimestre.

**Quittance** : reçu qui prouve que le locataire a payé une période en totalité. Elle est gratuite et sépare le loyer et les charges.

**Paiement partiel** : il donne lieu à un reçu, et non à une quittance. C'est la pratique retenue dans LocMate : une quittance n'est émise que pour une échéance réglée en totalité.

Le bail CIM du secteur libre prévoit aussi un loyer payable d'avance (« par trimestres / année / mois anticipés »). Le contrat généré rappelle, dans les obligations du bailleur, « remettre gratuitement une quittance pour chaque paiement intégral ».

## Dans LocMate
- Règle `r-quittance` : `maquette/src/data/legal.ts`.
- Quittance générée pour chaque échéance réglée en totalité, loyer et provision sur charges sur des lignes séparées : `quittanceHtml` dans `maquette/src/lib/financeDocs.ts` (voir DOC-QUITTANCE).

## À trancher
- Forme du reçu en cas de paiement partiel : le texte prévoit une quittance gratuite (art. 17) ; la forme du reçu reste à fixer (point ouvert du référentiel).
