---
id: PROC-INDEXATION-CALCUL
titre: Le calcul d'une révision de loyer, au centime
rubrique: 03-process-metier
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-INDEXATION, AUTO-INDEXATION]
sources: [LocMate - Indexation des loyers.pdf (26/11/2026), LocMate - Indexation/code/reviser-loyer.js, maquette/src/domain/lease.ts]
---

# Le calcul d'une révision de loyer, au centime

> **En bref** : nouveau loyer = ancien loyer × nouvel indice ÷ indice de référence. Les deux indices sont du même trimestre, à un an d'écart. Plancher, plafond et clause « à la hausse seulement » s'appliquent ensuite ; un seul arrondi, au centime, à la fin.

## Ce qu'il faut savoir
L'indice de référence est celui de la révision précédente, ou celui du début du bail la première fois (clause « en chaîne »).

Le plancher et le plafond se comparent à la variation de l'indice : le plancher d'abord, le plafond ensuite.

La clause « à la hausse seulement » empêche le loyer de descendre.

Si le loyer baisse, l'agence doit confirmer avant d'appliquer. LocMate ne neutralise jamais seul une baisse.

LocMate calcule en centimes et en fractions exactes, jamais en nombres à virgule, pour ne perdre aucun centime.

## Chiffres, délais, cas
Cinq cas pour un loyer de 3 000,00 €, sur l'ICC publié par l'INSEE :

| Cas | Indice de référence | Nouvel indice | Variation | Nouveau loyer |
|---|---|---|---|---|
| Hausse simple | 2 086 (T2 2025) | 2 103 (T2 2026) | +0,81 % | 3 024,45 € |
| Indice en baisse, pas de plancher | 2 205 (T2 2024) | 2 086 (T2 2025) | −5,40 % | 2 838,10 € (baisse à confirmer) |
| Même baisse, « à la hausse seulement » | 2 205 | 2 086 | −5,40 % | 3 000,00 € |
| Hausse simple, plancher 3 % | 2 086 | 2 103 | +0,81 % | 3 090,00 € (plancher) |
| Forte hausse, plafond 5 % | 1 966 (T2 2022) | 2 123 (T2 2023) | +7,99 % | 3 150,00 € (plafond) |

Exemple réel de démonstration : 7 800,00 € × 2 103 ÷ 2 086 = 7 863,57 € (+0,81 %), soit 63,57 € de plus par mois.

La maquette accepte aussi la méthode « moyenne annuelle » (moyenne des quatre trimestres) si le bail la prévoit.

## Dans LocMate
Fenêtre « Indexation à appliquer » (ligne de calcul affichée telle quelle).
Fichiers : `maquette/src/domain/lease.ts` (`reviseRent`), `LocMate - Indexation/code/reviser-loyer.js` (même résultat que LocMate au centime, vérifié sur 916 loyers), `LocMate - Indexation/code/locmate/calcul/revise.ts`.
