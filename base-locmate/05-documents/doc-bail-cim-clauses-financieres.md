---
id: DOC-BAIL-CIM-CLAUSES-FINANCIERES
titre: Bail CIM, durée, loyer, charges, dépôt et indexation
rubrique: 05-documents
statut: acquis
mis_a_jour: 2026-11-27
liens: [DOC-BAIL-CIM-2025, DROIT-DEPOT-GARANTIE, DROIT-INDEXATION-CADRE, DOC-BAIL-CIM-PARAMETRES]
sources: [maquette/src/contracts/cim-2025/source.txt, maquette/src/contracts/libre.ts, maquette/src/contracts/bridge.ts]
---

# Bail CIM, durée, loyer, charges, dépôt et indexation

> **En bref** : la partie financière du bail CIM fixe une durée d'un an reconductible, un loyer annuel payable d'avance, des charges en provisions ou au forfait, un dépôt de trois mois et une indexation annuelle sur l'IRL ou l'ICC.

## Ce qu'il faut savoir
**Durée** : date d'effet et date de fin (par défaut un an moins un jour, ex. 1er novembre → 31 octobre). Dénonciation par l'une ou l'autre partie trois mois avant l'échéance, par LRAR. Puis tacite reconduction par période d'un an.

**Loyer** : loyer **annuel**, hors charges ou charges comprises, en chiffres et en lettres. Payable par mois, trimestres ou année « anticipés », aux dates calculées à partir du mois d'effet (ex. « 1er novembre, 1er février, 1er mai et 1er août »), au domicile du bailleur ou de son mandataire. Paiement par chèque, virement ou prélèvement ; frais de règlement à la charge du preneur.

**Charges** : provisions sur charges ou montant forfaitaire, par période. La provision est réajustée en cours d'année selon les charges du dernier exercice de copropriété. Elle est estimative et non opposable au montant réel du syndic. Le solde dû se règle dans les quinze jours.

**Dépôt de garantie** : versé au bailleur ou à l'agence, non productif d'intérêts. Restitué au plus tard deux mois après la remise des clés, moins les sommes dues. Ce n'est pas un loyer d'avance. Réajusté chaque année pour toujours représenter trois mois de loyers et charges.

**Indexation** : chaque année à la date anniversaire, selon l'IRL ou l'ICC publié par l'INSEE, à partir d'un indice de base (trimestre, année, valeur). Plancher facultatif : jamais inférieure à 3 %. Première indexation à une date donnée (par défaut la date anniversaire).

## Chiffres, délais, cas
| Donnée saisie | Règle de LocMate |
|---|---|
| Fin du bail | Proposée : début + 1 an − 1 jour |
| Jour de paiement | Entre le 1er et le 28 |
| Charges annuelles estimées | Comparées aux charges par période × nombre de périodes ; écart de plus de 1 € = avertissement |
| Dépôt | Proposé : 3 mois de loyer et charges ; écart de plus de 1 € = avertissement non bloquant |
| Dépôt versé à l'agence | Impossible pour un bail sans agence |
| Première indexation | Proposée à la date anniversaire ; doit tomber après le début |

À la création, le bail CIM alimente le reste de LocMate : loyer et charges mensuels de référence, échéancier (mensuel, trimestriel, annuel), alertes, préavis de 3 mois de chaque côté, renouvellement tacite, honoraires de location de 10 % et TVA de 20 % par défaut.

## Dans LocMate
- Page « Dépôt et indexation » du bail (suggestion de dépôt affichée « N mois · montant ») : `maquette/src/screens/BailLibre.tsx`.
- Valeurs par défaut et contrôles : `defaultEnd`, `defaultFirstIndexation`, `suggestedDeposit`, `dueDates`, `checkLease` dans `maquette/src/contracts/libre.ts`.
- Raccord avec échéancier et alertes : `termsFromContract` dans `maquette/src/contracts/bridge.ts`.
