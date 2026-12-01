---
id: DROIT-INDEXATION-CADRE
titre: Ce que chaque régime permet pour l'indexation du loyer
rubrique: 01-droit-monaco
statut: acquis
mis_a_jour: 2026-11-27
liens: [DROIT-1235-DUREE-ET-LOYER, DROIT-LOI-887, DOC-BAIL-CIM-CLAUSES-FINANCIERES, PROC-INDEXATION, AUTO-INDEXATION]
sources: [maquette/src/data/legal.ts, maquette/src/contracts/cim-2025/source.txt, maquette/src/contracts/libre.ts, LocMate_Specification_Creation_Bien_Bail.docx, LocMate - Indexation des loyers.pdf]
---

# Ce que chaque régime permet pour l'indexation du loyer

> **En bref** : l'indexation ne vient jamais de la loi seule mais d'une clause du bail. En secteur libre, le bail CIM indexe chaque année sur l'IRL ou l'ICC avec un plancher facultatif de 3 % ; en loi n° 1.235, la révision est plafonnée à l'indice ; en loi n° 887, une clause est possible.

## Ce qu'il faut savoir
L'**indexation** fait évoluer le loyer chaque année selon un indice publié. L'**IRL** (indice de référence des loyers) et l'**ICC** (indice du coût de la construction) sont publiés par l'INSEE.

**Secteur libre (CIM 2025)** : le loyer est indexé chaque année à la date anniversaire du bail, sur l'IRL ou l'ICC. Le bail fixe l'indice de base (trimestre, année, valeur) et la date de la première indexation. Clause facultative : « l'indexation ne pourra jamais être inférieure à 3 % (Trois pour cent) ».

**Loi n° 1.235** (art. 20) : révision annuelle seulement par une clause d'indexation, plafonnée à la variation de l'indice de référence. Indice Habitat, jamais l'ICC par défaut. La hausse au renouvellement suit un autre mécanisme (art. 11 et 19).

**Loi n° 887** (art. 3) : une clause d'indexation peut être insérée dans le bail.

Le plancher de 3 % est une valeur contractuelle : il n'est jamais codé en dur. Une baisse d'indice sans base contractuelle n'est pas neutralisée automatiquement : LocMate affiche le résultat et demande une validation humaine. Une clause « à la hausse seulement » empêche le loyer de descendre.

## Chiffres, délais, cas
| Régime | Base | Indice | Limite |
|---|---|---|---|
| Secteur libre | Clause du bail CIM | IRL ou ICC (INSEE) | Plancher facultatif de 3 % (paramétrable) |
| Loi n° 1.235 | Clause d'indexation (art. 20) | Indice Habitat | Plafond = variation de l'indice |
| Loi n° 887 | Clause possible (art. 3) | Selon le bail | Selon le bail |

Formule utilisée : nouveau loyer = ancien loyer × nouvel indice ÷ indice de référence ; le plancher puis le plafond se comparent à la variation de l'indice ; un seul arrondi, au centime, à la fin.

## Dans LocMate
- Règles `r-revision`, `r887-indexation` : `maquette/src/data/legal.ts`.
- Champs de la clause CIM (indice, trimestre, année, valeur, première indexation, plancher) et contrôles : `maquette/src/contracts/libre.ts`.
- Le calcul et le suivi des révisions sont décrits dans la rubrique process (PROC-INDEXATION).
