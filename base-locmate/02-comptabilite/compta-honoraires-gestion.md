---
id: COMPTA-HONORAIRES-GESTION
titre: Calcul des honoraires de gestion
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-VIREMENT-HONORAIRES, COMPTA-MOIS-DU-PAIEMENT, COMPTA-TVA-DEUX-FLUX, DOC-MANDAT]
sources: [maquette/src/lib/finance.ts, maquette/src/data/types.ts, maquette/src/data/seed.ts, maquette/src/lib/compta.test.ts]
---

# Calcul des honoraires de gestion

> **En bref** : les honoraires de gestion = taux du mandat × base choisie dans le mandat, sur ce qui a été encaissé dans le mois. Le taux est TTC ; LocMate en déduit le HT et la TVA.

## Ce qu'il faut savoir
Chaque propriétaire a un mandat avec un **taux** (en % TTC) et une **base** de calcul.

| Base (libellé écran) | Ce qui est pris |
|---|---|
| Loyer hors charges encaissé | La part loyer des sommes reçues |
| Loyer charges comprises encaissé | Part loyer + part charges reçues |
| Loyer hors charges appelé | Le loyer de l'avis, payé ou non |

La TVA d'un loyer taxable n'entre jamais dans la base : les honoraires se calculent hors TVA du loyer.

Honoraires HT = honoraires TTC ÷ (1 + taux de TVA du mandat, 20 %).

**Pas de plafond, pas de frais de tenue de compte.** Ces règles ont été retirées, validé avec le cabinet.

Un lot sans propriétaire ni mandat ne génère pas d'honoraires.

Les exceptions commerciales du mandat (ex. « honoraires de gestion offerts 3 mois après remise en location ») sont notées sur le mandat.

## Chiffres, délais, cas
| Cas (tests) | Calcul | Honoraires |
|---|---|---|
| Loyer 1 000 € encaissé, 6 % hors charges | 1 000 × 6 % | 60 € TTC (50 € HT + 10 € TVA) |
| Deux loyers de 1 000 € arrivés en octobre | 2 000 × 6 % | 120 € |
| Bureau taxable : 10 000 € HT + 2 000 € TVA, 6 % | 10 000 × 6 % | 600 € TTC, dont 100 € de TVA |
| Données de démo | taux de 5 % à 8 % | base « hors charges » le plus souvent |

## Dans LocMate
- Calcul : `lotStatement` dans `maquette/src/lib/finance.ts` (« taux du mandat sur le loyer (hors TVA du loyer) ; pas de plafond, pas de frais de tenue de compte »).
- Libellés des bases : `baseLabels` (`maquette/src/lib/finance.ts`) ; type `Mandate` (`maquette/src/data/types.ts`).
- Relevé du propriétaire : ligne « Honoraires de gestion · 6 % du loyer encaissé, hors charges · facture de l'agence ».
