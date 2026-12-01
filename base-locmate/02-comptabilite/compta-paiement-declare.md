---
id: COMPTA-PAIEMENT-DECLARE
titre: Un paiement saisi à la main reste « déclaré » jusqu'au relevé
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-RAPPROCHEMENT, COMPTA-JUSTIFICATION-MANDANT, COMPTA-CYCLE-LOYER]
sources: [maquette/src/data/types.ts, maquette/src/lib/ledger.ts, maquette/src/lib/reconcile.ts, maquette/src/lib/tenantAccount.ts]
---

# Un paiement saisi à la main reste « déclaré » jusqu'au relevé

> **En bref** : un règlement reçu hors relevé (chèque, espèces, virement annoncé par le locataire) est enregistré comme « déclaré ». Il ne devient sûr que lorsque le relevé bancaire le montre, sans jamais être compté deux fois.

## Ce qu'il faut savoir
Le gestionnaire peut enregistrer un règlement avec « Encaisser un règlement ». Ce paiement est marqué **déclaré, à confirmer par relevé**.

Il compte tout de suite chez le locataire : son échéance est payée. Mais il n'est pas encore en banque.

En comptabilité, il passe sur un compte d'attente dédié (511200 / 467 du lot, journal OD), pas sur la banque.

Au prochain import, si une ligne du relevé porte le même locataire et le même montant, elle **confirme** le paiement déclaré. Aucun second paiement n'est créé.

Dans la justification du compte mandant, les paiements déclarés sont retirés du solde attendu (« Comptés chez le locataire, pas encore en banque »).

Sur le relevé de compte du locataire, la ligne reste signalée « déclaré » jusque-là.

## Dans LocMate
- Champ `confirmed` du paiement (`Payment`) dans `maquette/src/data/types.ts`.
- Écriture « Paiement déclaré loyer … (à confirmer par relevé) » : `maquette/src/lib/ledger.ts`.
- Confirmation : cas `confirme-declare` dans `maquette/src/lib/reconcile.ts`.
- Contrôle « Opérations saisies à la main » du rapprochement du mois ; libellé d'opération « À confirmer par relevé ».
