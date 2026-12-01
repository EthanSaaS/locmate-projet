---
id: COMPTA-MOIS-DU-PAIEMENT
titre: Un paiement compte dans le mois où il arrive sur le relevé
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-IMPUTATION-PAIEMENTS, COMPTA-REVERSEMENTS, COMPTA-HONORAIRES-GESTION]
sources: [maquette/src/lib/finance.ts, maquette/src/lib/compta.test.ts, maquette/src/lib/ledger.ts]
---

# Un paiement compte dans le mois où il arrive sur le relevé

> **En bref** : un loyer payé en retard est compté et reversé le mois de son arrivée. Un loyer payé d'avance attend au compte du lot jusqu'au mois de son échéance.

## Ce qu'il faut savoir
**Retard.** Le loyer de septembre reçu en octobre reste imputé à septembre (son avis est soldé), mais il est **compté et reversé en octobre**. Le propriétaire peut recevoir deux loyers le même mois, jamais deux fois le même. Règle validée par le cabinet.

Le libellé le dit : « Loyer septembre 2026 reçu en octobre · … ». Le relevé du propriétaire indique « reçus en retard ».

**Avance.** Le loyer de novembre reçu fin octobre est inscrit au compte du lot avec le libellé « payé d'avance ». Il n'entre ni dans le reversement ni dans les honoraires d'octobre. Il compte en novembre.

**Pas d'écriture à l'échéance.** L'écriture naît au paiement ; rien n'est repassé quand le mois du loyer payé d'avance arrive.

**Ni plafond ni frais fixes.** Les honoraires sont calculés sur ce qui est arrivé dans le mois, sans plafond ni frais de tenue de compte, même si un ancien mandat en portait (validé avec le cabinet).

## Chiffres, délais, cas
Test : loyer 1 000 € + 100 € de charges, mandat à 6 % sur le loyer hors charges encaissé. Septembre payé le 4 octobre, octobre payé le 2 octobre.

| Mois | Encaissé | Part loyer | Honoraires |
|---|---|---|---|
| Septembre | 0 € | 0 € | 0 € |
| Octobre | 2 200 € | 2 000 € | 120 € |

Test « payé d'avance » : loyer de novembre (1 100 €) payé le 28 octobre → encaissé d'octobre 0 €, encaissé de novembre 1 100 €.

## Dans LocMate
- `receiptMonth` et `receiptsOf` : `maquette/src/lib/finance.ts`.
- Tests « Loyer payé en retard » et « Loyer payé d'avance » (section « Règles validées par le cabinet ») : `maquette/src/lib/compta.test.ts`.
- Libellés d'écriture « payé d'avance » et « reçu en … » : `maquette/src/lib/ledger.ts`.
