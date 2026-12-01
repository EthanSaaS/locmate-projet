---
id: COMPTA-COMPTE-LOCATAIRE
titre: Le relevé de compte du locataire
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-PAIEMENT-DECLARE, COMPTA-IMPUTATION-PAIEMENTS, COMPTA-DEPOTS-GARANTIE]
sources: [maquette/src/lib/tenantAccount.ts, maquette/src/lib/compta.test.ts, maquette/src/lib/ledger.ts, maquette/src/lib/financeDocs.ts]
---

# Le relevé de compte du locataire

> **En bref** : ce que doit un locataire se suit par ses échéances, pas par un compte comptable. Son relevé liste, ligne par ligne, ce qui lui a été appelé, ce qu'il a payé et son solde.

## Ce qu'il faut savoir
En comptabilité de gestion, il n'y a **pas de compte 411 par locataire** (système revu avec le cabinet le 26/11/2026). La dette du locataire se lit sur ses échéances.

Le relevé de compte du locataire en donne la lecture : chaque appel au débit, chaque règlement au crédit, et le solde courant.

Un paiement déclaré, pas encore vu sur le relevé bancaire, reste signalé « déclaré ».

Une retenue sur dépôt de garantie au titre des loyers dus est imputée sur son compte et le solde.

Les échéances futures n'apparaissent pas.

## Chiffres, délais, cas
Test : loyer 1 000 € + 100 € de charges. Septembre payé 1 100 €. Octobre : 600 € déclarés, non confirmés.

| Ligne | Solde |
|---|---|
| Appel septembre | 1 100 € |
| Paiement septembre | 0 € |
| Appel octobre | 1 100 € |
| Paiement octobre (déclaré) | 500 € |

Avec une retenue de 500 € sur le dépôt au titre des loyers, le solde final tombe à 0 €.

## Dans LocMate
- Fiche du compte locataire (clic sur le nom dans les loyers : solde, règlements par mois, quittances, relance).
- Calcul : `tenantAccountRows` dans `maquette/src/lib/tenantAccount.ts` ; test « Relevé de compte du locataire » dans `maquette/src/lib/compta.test.ts`.
- Document : `tenantStatementHtml` dans `maquette/src/lib/financeDocs.ts`.
