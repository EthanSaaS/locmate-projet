---
id: COMPTA-IMPUTATION-PAIEMENTS
titre: Un paiement solde d'abord le mois le plus ancien, au prorata du TTC
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-MOIS-DU-PAIEMENT, COMPTA-RAPPROCHEMENT, COMPTA-TVA-DEUX-FLUX]
sources: [maquette/src/lib/finance.ts, maquette/src/lib/compta.test.ts]
---

# Un paiement solde d'abord le mois le plus ancien, au prorata du TTC

> **En bref** : quand un locataire paie, son argent règle d'abord l'avis le plus ancien encore ouvert, puis les suivants. Un paiement partiel se découpe entre loyer, charges et TVA au prorata.

## Ce qu'il faut savoir
**Le plus ancien d'abord.** Un paiement de loyer solde l'avis ouvert le plus ancien du locataire, puis le suivant, et ainsi de suite. S'il dépasse tout ce qui est dû, l'excédent (trop-perçu) reste sur le dernier avis. Règle validée par l'utilisateur le 19/11/2026.

**Trop-perçu reporté par défaut.** Un trop-perçu se reporte par défaut sur le document suivant : le prochain avis d'échéance s'il vient du locataire, le prochain relevé de gestion s'il concerne le propriétaire. Le remboursement reste possible, au choix du gestionnaire. Décidé le 03/12/2026.

**Prorata du TTC.** Un paiement partiel ne paie pas « d'abord le loyer » ou « d'abord les charges ». Chaque euro reçu se répartit dans les proportions de l'avis : loyer, charges, TVA. Règle validée avec le cabinet le 23/11/2026.

Cette répartition compte : les honoraires se calculent sur la part loyer, et la TVA reçue revient au propriétaire.

## Chiffres, délais, cas
Paiement partiel (test) : loyer 1 000 €, charges 100 €, TVA 220 €, soit 1 320 € appelés. Le locataire paie 660 €.

| Part | Montant |
|---|---|
| Loyer | 500 € |
| Charges | 50 € |
| TVA | 110 € |

Plus ancien d'abord (test) : trois avis de 1 100 €, août (rien payé), septembre (300 € déjà payés), octobre (rien payé).

| Paiement reçu | Répartition |
|---|---|
| 1 100 € | Août 1 100 € |
| 2 000 € | Août 1 100 €, septembre 800 €, octobre 100 € |
| 3 200 € | … octobre 1 300 € (dont 200 € de trop-perçu) |

## Dans LocMate
- `allocateOldestFirst` et l'imputation au prorata dans `lotStatement` : `maquette/src/lib/finance.ts`.
- Tests « Paiement partiel : au prorata du TTC » et « Paiement de loyer : solde d'abord le mois le plus ancien » : `maquette/src/lib/compta.test.ts`.
