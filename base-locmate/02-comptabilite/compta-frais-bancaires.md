---
id: COMPTA-FRAIS-BANCAIRES
titre: Frais bancaires du compte de gestion
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-DEUX-COMPTABILITES, COMPTA-RAPPROCHEMENT, COMPTA-FONDS-DE-TIERS]
sources: [maquette/src/lib/ledger.ts, maquette/src/lib/reconcile.ts]
---

# Frais bancaires du compte de gestion

> **En bref** : les frais prélevés par la banque sur le compte mandant sont à la charge de l'agence, pas des propriétaires (validé le 26/11/2026). L'écriture côté gestion reste à confirmer avec le cabinet.

## Ce qu'il faut savoir
Le relevé du compte mandant porte des frais : tenue de compte, commissions sur virements, cotisations, agios.

LocMate les repère au libellé (« frais », « commission », « cotisation », « agios ») et les **propose** comme frais bancaires. Ils restent « À vérifier » : le gestionnaire confirme.

Une fois confirmés, ils sont passés au compte 627 « Frais bancaires », avec le libellé « Frais bancaires du compte de gestion · à la charge de l'agence (écriture à confirmer) ».

Ils ne touchent aucun compte de lot : aucun propriétaire ne les supporte.

## Chiffres, délais, cas
| Ligne de démo | Montant | Statut proposé |
|---|---|---|
| FRAIS TENUE DE COMPTE OCT | −24,60 € | À vérifier · frais bancaires |
| COMMISSION VIREMENTS SEPA | −18,50 € | À vérifier · frais bancaires |

## Dans LocMate
- Reconnaissance : `propose` dans `maquette/src/lib/reconcile.ts`.
- Écriture : branche `frais_bancaires` de `maquette/src/lib/ledger.ts`.

## À trancher
- Écriture exacte côté comptabilité de gestion (le 627 est un compte de l'agence) : « reste à confirmer avec le cabinet ».
