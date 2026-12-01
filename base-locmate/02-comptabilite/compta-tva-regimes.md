---
id: COMPTA-TVA-REGIMES
titre: Régime de TVA d'un lot selon son usage
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-TVA-DEUX-FLUX, COMPTA-TVA-DECLARATION, COMPTA-IMPUTATION-PAIEMENTS]
sources: [maquette/src/lib/vat.ts, maquette/src/lib/vat.test.ts, maquette/src/data/types.ts]
---

# Régime de TVA d'un lot selon son usage

> **En bref** : LocMate propose le régime de TVA de chaque lot d'après son usage (habitation, bureau, parking…). Le taux standard est 20 %. Quand l'information manque, il n'improvise jamais : le lot passe « à vérifier ».

## Ce qu'il faut savoir
**Exonéré n'est pas un taux de 0 %.** L'opération est hors du champ taxable : aucune TVA, pas même à zéro.

**Régime proposé par défaut**, paramétrable :

| Usage du lot | Régime proposé | Note |
|---|---|---|
| Habitation nue | Exonéré | — |
| Habitation meublée | Exonéré | Location meublée classique |
| Local professionnel | Exonéré | Le bailleur peut opter pour la TVA (20 %) |
| Parking | Taxable | S'il est l'accessoire d'une location, il en suit le régime |
| Hébergement para-hôtelier | À vérifier | Traitement spécifique |
| Autre situation | À vérifier | À valider avant tout calcul |

**Accessoire.** Un parking loué avec un logement prend le régime du logement. Sans lot principal connu, il passe « à vérifier ».

**Charges.** Par défaut elles suivent le loyer (taxées s'il est taxé) ; on peut les mettre hors TVA.

**Exigibilité.** À l'encaissement (par défaut) : la TVA due est la part comprise dans ce qui a été payé. D'après les débits : toute la TVA facturée.

**TVA figée.** La TVA est calculée à la création de l'échéance et n'est jamais recalculée après coup. Un changement de régime ne touche pas les échéances passées.

**Avoir.** Une régularisation est une ligne négative, ventilée comme l'échéance d'origine.

## Chiffres, délais, cas
| Cas (tests) | TVA |
|---|---|
| Bureau avec option : 9 500 € + 600 € de charges | 2 020 € |
| Parking seul : 350 € | 70 € |
| Charges hors TVA : 1 000 € + 100 € | 200 € |
| Bureau, 6 000 € payés sur 12 120 € (encaissement) | 1 000 € exigibles, 6 120 € restant dus |
| Parking impayé (70 € facturés) | 0 € à l'encaissement, 70 € d'après les débits |
| Avoir de 100 € HT, local taxable | −100 € HT, −20 € TVA, −120 € TTC |

## Dans LocMate
- Règles : `VAT_RULES`, `suggestVat`, `effectiveRegime`, `vatInvoiced`, `vatLine`, `creditLine` dans `maquette/src/lib/vat.ts` ; libellés `USAGE_LABEL`, `REGIME_LABEL`.
- Paramètres TVA du lot : type `VatConfig` dans `maquette/src/data/types.ts` (statut suggéré / confirmé / à vérifier, date d'option, base retenue).
- Tests : `maquette/src/lib/vat.test.ts`.
