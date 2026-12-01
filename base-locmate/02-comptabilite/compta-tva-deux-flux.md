---
id: COMPTA-TVA-DEUX-FLUX
titre: La TVA suit deux flux qui ne s'additionnent jamais
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-TVA-REGIMES, COMPTA-TVA-DECLARATION, COMPTA-FONDS-DE-TIERS, COMPTA-HONORAIRES-GESTION]
sources: [maquette/src/lib/vat.ts, maquette/src/lib/vat.test.ts, maquette/src/lib/vatReturn.ts, maquette/src/lib/finance.ts]
---

# La TVA suit deux flux qui ne s'additionnent jamais

> **En bref** : la TVA sur les loyers est due par le propriétaire ; la TVA sur les honoraires est due par l'agence. LocMate les calcule séparément et ne les mélange jamais.

## Ce qu'il faut savoir
**Flux 1 : TVA sur les loyers et charges.** Elle ne concerne que les locaux taxables (voir COMPTA-TVA-REGIMES). Elle est due par le **propriétaire** : l'agence n'est que mandataire. La TVA encaissée avec le loyer lui est reversée avec son loyer. Chaque propriétaire la déclare lui-même ; LocMate lui prépare un récapitulatif.

**Flux 2 : TVA sur les honoraires.** Elle est due par l'**agence**, sur tout ce qu'elle facture (gestion, location, frais de bail, suivi de travaux). C'est la seule TVA de la comptabilité de l'agence.

Conséquences :
- Les honoraires se calculent sur le loyer hors TVA.
- La TVA du loyer ne passe jamais dans la comptabilité de l'agence.
- Deux propriétaires aux régimes différents ont des synthèses séparées.

En pratique, au 25/11/2026, l'utilisateur a indiqué que la TVA sur les loyers ne concerne que les baux commerciaux, que LocMate ne gère pas encore. Le moteur reste en place ; la fonction TVA s'active dans Paramètres.

## Chiffres, délais, cas
Test : bureau avec option TVA, loyer 10 000 € HT + 2 000 € de TVA, tout payé (12 000 €). Mandat à 6 %.

| Élément | Montant | Qui le doit |
|---|---|---|
| TVA sur le loyer | 2 000 € | Propriétaire, reversée avec le loyer |
| Base des honoraires | 10 000 € | — |
| Honoraires TTC | 600 € | — |
| TVA sur les honoraires | 100 € | Agence |
| Net revenant au propriétaire | 11 400 € | 10 000 + 2 000 − 600 |

## Dans LocMate
- Moteur : `maquette/src/lib/vat.ts` (« Deux flux qui ne s'additionnent jamais »).
- Test « TVA des loyers (propriétaire) et TVA des honoraires (agence) restent séparées » : `maquette/src/lib/vat.test.ts`.
- TVA de la période pour chacun des deux redevables : `maquette/src/lib/vatReturn.ts`.
- Activation : `features.tva` (Paramètres).
