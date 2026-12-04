---
id: COMPTA-CORRECTIONS
titre: Corriger une opération passée
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-12-04
liens: [COMPTA-CLOTURE, COMPTA-ECRITURES-AUTOMATIQUES, COMPTA-IMPUTATION-PAIEMENTS, COMPTA-COMPTE-DU-LOT, COMPTA-RAPPROCHEMENT]
sources: [maquette/src/lib/corrections.ts, maquette/src/lib/corrections.test.ts, maquette/src/store/store.ts, maquette/src/ui/CorrectionKit.tsx, maquette/src/ui/LotAccount.tsx, maquette/src/screens/ComptaHub.tsx, maquette/src/screens/Operations.tsx, maquette/src/lib/ledger.ts]
---

# Corriger une opération passée

> **En bref** : on ne supprime rien et on ne touche jamais à la banque. Une correction annule ce qui a été passé et passe la bonne écriture, avec un motif obligatoire. Si le mois est validé, la correction va sur le mois suivant.

## Ce qu'il faut savoir
**Rien n'est supprimé.** Une correction annule l'écriture d'origine (contre-passation) et passe la bonne. La ligne d'origine reste visible, barrée, avec un lien vers sa correction.

**Le motif est obligatoire.** L'auteur et la date sont enregistrés dans l'historique de l'opération. Il n'y a pas de journal des corrections à part (décidé le 03/12/2026).

**La banque ne change jamais.** Une ligne du relevé bancaire est un fait. On change seulement ce à quoi elle est rattachée. Une correction est donc une écriture d'opérations diverses (OD) entre comptes de lots, jamais sur le compte 512100.

**Mois non validé ou validé.** Tant que le mois n'est pas validé, la correction s'applique à ce mois-là. Un mois est validé quand son rapprochement est clôturé, ou quand le relevé de gestion du propriétaire est validé. Il ne change plus : la correction passe sur le mois en cours avec la mention « corrige <mois> ». Si c'est le mois en cours qui est validé, elle passe sur le mois suivant. Elle apparaît sur le prochain relevé et le prochain avis. Les documents déjà envoyés ne changent pas.

**Seule une réaffectation passe une écriture.** Un loyer rangé sur le mauvais locataire, lot, propriétaire ou mois passe d'un compte de lot à l'autre. Une erreur de montant ne passe aucune écriture, car la banque a payé le montant réel. Elle change ce qui est dû (relevé, avis), et l'écart se règle avec le fournisseur (avoir).

**Trop-perçu.** Par défaut, il est reporté sur l'avis suivant du locataire et déduit du total à régler. L'agence peut choisir de le rembourser, avec un motif (décidé le 03/12/2026).

## Chiffres, délais, cas
| Cas | Ce qui est passé | Écriture |
|---|---|---|
| Loyer de 9 670 € d'Elise Girard rattaché à Emma Girard (même libellé « GIRARD E. »), octobre validé | − 9 670 € sur l'avis d'Emma, + 9 670 € sur celui d'Elise, au relevé de novembre | OD : D 467 lot d'Emma / C 467 lot d'Elise |
| Entretien de chaudière saisi 180 € au lieu de 150 € | Contre-passation + 180 €, nouvelle ligne − 150 € : + 30 € au propriétaire | Aucune |
| Charge saisie deux fois | Contre-passation de la ligne en trop | Aucune |
| Serrure payée par le locataire, 240 € | − 240 € au compte du lot, − 240 € sur son prochain avis | Aucune |
| Trop-perçu de 1 450 € | Déduit du prochain avis (par défaut), ou remboursé | Aucune |
| Virement au propriétaire rejeté | Redevient à reverser | Aucune (rien n'a été débité) |

## Dans LocMate
- **Règles** : `maquette/src/lib/corrections.ts` (fonctions pures). **Tests** : `maquette/src/lib/corrections.test.ts`.
- **Actions** : `reassignRent`, `correctExpense`, `addLotEntry`, `refundExcess`, `cancelTransfer`, et `resolveLine` avec un motif (`maquette/src/store/store.ts`).
- **Écrans** :
  - Opérations › une ligne › « Annuler ou corriger le rapprochement » ;
  - Opérations › Par bien › un lot › « Corriger le montant », « Annuler », « + Ajouter une écriture » ;
  - trop-perçu sous la ligne du loyer ;
  - fiche du reversement › « Annuler ce virement ».
- **Briques d'écran communes** (motif, mois validé, « Ce qui sera passé ») : `maquette/src/ui/CorrectionKit.tsx`.
- **Grand livre** : section 7 de `useLedger` (`maquette/src/lib/ledger.ts`), une pièce `CO-<id>` par correction.
- **Pas encore codé** :
  - l'avoir sur une facture d'honoraires déjà émise quand une réaffectation change la part loyer ;
  - l'imputation du trop-perçu sur l'échéance suivante à sa création.
- **Document développeurs** : section « Corriger une opération passée ». **Canvas des écrans** : « LocMate · Corriger une opération passée ».
