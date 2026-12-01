---
id: COMPTA-RAPPROCHEMENT
titre: Rapprochement bancaire, identifier ce qui est sûr et ne jamais forcer le reste
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-IMPORT-RELEVES, COMPTA-PAIEMENT-DECLARE, COMPTA-IMPUTATION-PAIEMENTS, COMPTA-APPELS-DE-FONDS]
sources: [maquette/src/lib/reconcile.ts, maquette/src/lib/reconcile.test.ts, maquette/src/data/accounting.ts, maquette/src/store/store.ts]
---

# Rapprochement bancaire, identifier ce qui est sûr et ne jamais forcer le reste

> **En bref** : pour chaque ligne du relevé, LocMate propose une affectation. Il valide seul ce qui est certain, propose ce qui est probable, et laisse le reste en alerte. Règle d'or : on ne force jamais une correspondance incertaine.

## Ce qu'il faut savoir
**Rapprocher**, c'est relier une ligne du relevé à ce qu'elle règle : un loyer, une facture, un reversement…

Chaque ligne prend l'un de trois statuts :
- **Identifié** : correspondance unique et sûre. Comptabilisée automatiquement.
- **À vérifier** : une proposition existe, le gestionnaire la confirme. Quand LocMate hésite entre deux explications, il les montre côte à côte (« À décider »).
- **Non identifié** : rien de fiable. Aucune écriture, la ligne reste en alerte.

**Ordre de recherche** :
1. Règles mémorisées par l'agence (après une correction, appliquées aux imports suivants, toujours modifiables).
2. Versement d'un propriétaire pour un appel de fonds envoyé (référence ou nom + montant).
3. Crédit : paiement déclaré à confirmer, puis nom du locataire + montant attendu.
4. Débit : facture à payer (fournisseur + montant), reversement transmis, transfert d'honoraires, frais bancaires.

Une fois validée, la ligne met tout à jour en une fois : échéance payée, facture réglée, reversement confirmé, appel de fonds réglé, honoraires confirmés.

## Chiffres, délais, cas
| Cas (tests) | Résultat |
|---|---|
| « VIR SEPA LINDQVIST A. LOYER OCT » 3 500 €, attendu 3 500 € | Identifié |
| Deux locataires « Faure » à 2 800 € | À vérifier, jamais forcé |
| Payeur reconnu, 1 500 € sur 3 500 € | À vérifier, « paiement partiel » |
| « VIR SEPA MONACO EVENTS SAM » 1 250 € | Non identifié |
| « VIR SEPA PLOMBERIE DEMO SARL F-1 » −240 € | Identifié (facture) |
| « COMMISSION VIREMENTS SEPA » −18,50 € | À vérifier (frais bancaires) |
| Même loyer sur un relevé scanné (OCR) | À vérifier |
| Appel de fonds pas encore envoyé | Jamais rapproché |

## Dans LocMate
- Moteur et cas : `propose` dans `maquette/src/lib/reconcile.ts`, tests `maquette/src/lib/reconcile.test.ts` (« identifier ce qui est sûr, proposer ce qui est probable, ne jamais forcer le reste »).
- Libellés des affectations (« Loyer et charges », « Règlement de facture », « À identifier (alerte) »…) : `MATCH_LABEL` dans `maquette/src/data/accounting.ts`.
- Effets d'une ligne validée : `applyMatch` dans `maquette/src/store/store.ts`.
- Accueil Finances « Ce qui demande votre attention » (Prêt à valider / À décider / À compléter) : `maquette/src/screens/FinanceHome.tsx`.
