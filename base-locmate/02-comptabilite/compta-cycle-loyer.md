---
id: COMPTA-CYCLE-LOYER
titre: Le cycle d'un loyer, de l'échéance au reversement
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-RAPPROCHEMENT, COMPTA-MOIS-DU-PAIEMENT, COMPTA-HONORAIRES-GESTION, COMPTA-REVERSEMENTS, DOC-AVIS-ECHEANCE, DOC-QUITTANCE]
sources: [maquette/src/lib/finance.ts, maquette/src/lib/status.ts, maquette/src/screens/ComptaHub.tsx, maquette/src/screens/Encaissements.tsx]
---

# Le cycle d'un loyer, de l'échéance au reversement

> **En bref** : un loyer suit toujours le même chemin : appel (avis d'échéance), encaissement lu sur le relevé, rapprochement, inscription au compte du lot, honoraires, puis reversement au propriétaire.

## Ce qu'il faut savoir
1. **Appel de loyer.** Une échéance est créée pour la période : loyer hors taxes + charges + TVA éventuelle (figée sur l'échéance). L'avis d'échéance est un document, pas une écriture.
2. **Encaissement bancaire.** Le virement arrive sur le compte mandant et apparaît dans le relevé importé.
3. **Rapprochement.** LocMate relie la ligne à l'échéance (voir COMPTA-RAPPROCHEMENT). La quittance du loyer soldé est prête.
4. **Compte du lot.** Le loyer crédite le 467 du lot.
5. **Honoraires.** Le taux du mandat s'applique au loyer encaissé.
6. **Reversement.** Le net revient au propriétaire : approuvé, transmis à la banque, confirmé par relevé.

**Statut d'une échéance** : Payé (tout reçu), Partiel (une partie), En retard (rien reçu, date passée), À venir (date pas encore atteinte).

**Rythme du bail.** Un avis peut couvrir 1, 3 ou 12 mois (mensuel, trimestriel, annuel). Les mois couverts par un avis trimestriel affichent « Couvert par l'avis » : rien n'est attendu, pas de retard, pas de relance.

**Règlement hors contrat.** Si un locataire paie un mois sur un trimestre, le gestionnaire décide : garder le trimestre (le solde est relancé) ou accepter le paiement au mois pour cet avis. Un excédent est reporté sur l'avis suivant. Rien n'est décidé automatiquement.

## Dans LocMate
- Chemin affiché dans le détail d'une opération : « Appel de loyer → Créance locataire → Encaissement bancaire → Compte du lot → Reversement » (`FlowPath`, `maquette/src/screens/ComptaHub.tsx`).
- Statuts : `statusOf` (`maquette/src/lib/finance.ts`), libellés `echeanceStatusMeta` (`maquette/src/lib/status.ts`).
- Rythme et écarts : `monthsOf`, `paymentGap` (`maquette/src/lib/finance.ts`) ; aide « Comment sont gérés les loyers trimestriels ? » (`maquette/src/screens/Encaissements.tsx`).

## À trancher
- Reversement au propriétaire et honoraires d'un trimestre payé d'avance : « tout le trimestre au mois de l'encaissement, ou mois par mois » — règle à valider avec l'agence.
