---
id: COMPTA-FONDS-DE-TIERS
titre: L'agence est mandataire, l'argent des tiers n'est jamais mélangé au sien
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-DEUX-COMPTABILITES, COMPTA-COMPTE-DU-LOT, COMPTA-JUSTIFICATION-MANDANT, COMPTA-IMPORT-RELEVES]
sources: [maquette/src/data/accounting.ts, maquette/src/lib/ledger.ts, maquette/src/screens/Compta.tsx]
---

# L'agence est mandataire, l'argent des tiers n'est jamais mélangé au sien

> **En bref** : les loyers, les dépôts de garantie et l'argent des propriétaires ne sont pas à l'agence. Ils vivent sur un compte bancaire à part, le compte mandant, suivi dans une comptabilité à part.

## Ce qu'il faut savoir
L'agence agit au nom des propriétaires : elle est **mandataire**. Un mandataire agit pour le compte d'un autre, en vertu d'un mandat de gestion.

L'argent qu'elle encaisse pour eux s'appelle des **fonds de tiers**. Il ne lui appartient pas.

LocMate tient donc deux comptes bancaires, de deux natures :

| Compte | Nature | Ce qui y passe |
|---|---|---|
| Compte mandant | Fonds de tiers | Loyers, charges, dépôts de garantie, factures des lots, reversements aux propriétaires |
| Compte de l'agence | Fonds propres de l'agence | Honoraires reçus, frais de l'agence, avances faites pour un propriétaire |

Les deux ne sont **jamais mélangés**. L'agence ne touche ses honoraires qu'en les virant du compte mandant vers son propre compte, avec une facture (voir COMPTA-VIREMENT-HONORAIRES).

LocMate ne se connecte à aucune banque et n'exécute aucun virement. Tout part des relevés que l'agence dépose, et c'est l'agence qui saisit ses virements dans sa banque.

## Chiffres, délais, cas
| Élément | Valeur dans la maquette | Remarque |
|---|---|---|
| Garantie financière affichée | 3 500 000 € | Montant d'exemple ; l'écran montre la part des fonds détenus par rapport à ce plafond |

## Dans LocMate
- Vue « Trésorerie et soldes » de la comptabilité : carte « Garantie financière » (« Fonds détenus pour compte de tiers : … % du plafond garanti »).
- Deux comptes déclarés dans `maquette/src/data/accounting.ts` (`bankAccounts`, `kind: 'mandant' | 'agence'`).
- Principe rappelé en tête de `maquette/src/lib/ledger.ts` : « Le logiciel ne se connecte à aucune banque et n'exécute aucun virement. »
