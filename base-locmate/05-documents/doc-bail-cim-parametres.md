---
id: DOC-BAIL-CIM-PARAMETRES
titre: Les montants du bail CIM se règlent sans toucher au code
rubrique: 05-documents
statut: acquis
mis_a_jour: 2026-11-27
liens: [DOC-BAIL-CIM-2025, DOC-BAIL-CIM-CONDITIONS-GENERALES, DOC-BAIL-CIM-CLAUSES-FINANCIERES]
sources: [maquette/src/contracts/libre.ts, maquette/src/screens/Settings.tsx, maquette/src/contracts/cim.test.ts]
---

# Les montants du bail CIM se règlent sans toucher au code

> **En bref** : les montants et taux du bail CIM (frais de relance, clause pénale, plancher, dépôt…) sont des paramètres modifiables dans Paramètres › Modèle de bail. Le contrat suit, sans redéploiement.

## Ce qu'il faut savoir
Les valeurs par défaut sont celles du modèle CIM 2025. Quand la CIM revoit son tarif, l'agence change le paramètre ; le texte du contrat est mis à jour seul, montants en lettres compris.

Un test vérifie que le contrat suit les paramètres modifiés.

## Chiffres, délais, cas
| Paramètre | Défaut | Unité | Clause |
|---|---|---|---|
| Délai de la clause résolutoire | 8 | jours | 7 |
| Frais de rappel simple | 54 | € TTC | 7 |
| Frais de commandement de payer | 108 | € TTC | 7 |
| Indemnité de refus de visite | 500 | € | 6.4 |
| Clause pénale | 20 | % | 8 |
| Intérêt moratoire mensuel | 0,75 | % | 8 |
| Plancher d'indexation | 3 | % | Indexation |
| Plancher proposé par défaut | oui | — | Indexation |
| Dépôt de garantie proposé | 3 | mois de loyer et charges | Dépôt de garantie |
| Indemnité d'occupation sans bail | 3 | × le montant journalier | 3.5 |
| Référence légale AMSF | Loi 1.362 modifiée | — | 13 |

## Dans LocMate
- Paramètres et libellés : `DEFAULT_PARAMS` et `PARAM_LABELS` dans `maquette/src/contracts/libre.ts`.
- Écran : Paramètres › « Modèle de bail · habitation, secteur libre » : `maquette/src/screens/Settings.tsx`.
