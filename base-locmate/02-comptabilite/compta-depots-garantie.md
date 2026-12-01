---
id: COMPTA-DEPOTS-GARANTIE
titre: Dépôts de garantie, détenus à part et jamais reversés
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-FONDS-DE-TIERS, COMPTA-JUSTIFICATION-MANDANT, DROIT-DEPOT-GARANTIE, PROC-SORTIE-LOCATAIRE, DOC-DECOMPTE-DEPOT]
sources: [maquette/src/lib/deposits.ts, maquette/src/lib/ledger.ts, maquette/src/lib/compta.test.ts, maquette/src/lib/lotAccounts.ts]
---

# Dépôts de garantie, détenus à part et jamais reversés

> **En bref** : le dépôt de garantie appartient au locataire. L'agence le garde sur le compte mandant, dans un compte par bail, sans jamais le reverser au propriétaire. À la sortie, on retient ce qui est dû puis on restitue le reste.

## Ce qu'il faut savoir
**Garde.** Le dépôt reçu va au compte 165 du bail (« Dépôt de garantie gardé par l'agence »). Ce n'est pas un revenu : il apparaît à part sur le relevé et le récapitulatif annuel du propriétaire (« Dépôt détenu »).

**À la sortie, LocMate propose les retenues** ; l'agent les vérifie et les chiffre, jamais appliquées sans lui :
- loyers et charges restant dus (montant repris automatiquement) ;
- chaque dégradation notée à l'état des lieux de sortie (à chiffrer, 0 € au départ) ;
- régularisation des charges, autre retenue.

**À restituer = dépôt − retenues.** Un résultat négatif est un reste dû par le locataire.

**Écritures.** Chaque retenue passe du 165 du bail au 467 du lot. La restitution passe du 165 à la banque.

**Statuts** : Décompte à envoyer → Décompte envoyé · à restituer → Restitué (confirmé par le relevé).

**Délai.** Deux mois au plus après la remise des clés dans le bail CIM 2025 (secteur libre). Pour les autres régimes, délai indicatif de deux mois, « à confirmer selon le bail et le régime ».

## Chiffres, délais, cas
| Cas (tests) | Résultat |
|---|---|
| Dépôt 4 000 €, retenues 420 € (loyers) + 380 € (état des lieux) | 800 € retenus, 3 200 € à restituer |
| Dépôt 500 €, retenue 800 € | −300 € : reste dû par le locataire |
| 420 € d'impayés + parquet abîmé au séjour | Retenues proposées : 420 € (loyers), 0 € (à chiffrer) |
| Remise des clés le 30/09/2026, bail CIM | Date limite 30/11/2026 |

## Dans LocMate
- Finances › Loyers › « Dépôts de garantie » ; décompte PDF au locataire (`depositSettlementHtml`, `maquette/src/lib/financeDocs.ts`).
- Règles : `proposeDeductions`, `refundOf`, `depositDeadline`, `STATUS_LABEL` dans `maquette/src/lib/deposits.ts` ; tests « Dépôt de garantie » dans `maquette/src/lib/compta.test.ts`.
- Écritures 165 : section 5 de `maquette/src/lib/ledger.ts`.
- Contrôle du dossier CAC : « Dépôts de garantie conservés sur le compte mandant ».
