---
id: COMPTA-PROVISIONS-CHARGES
titre: Provisions sur charges conservées et régularisation annuelle
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-COMPTE-DU-LOT, COMPTA-FACTURES-FOURNISSEURS, COMPTA-JUSTIFICATION-MANDANT, COMPTA-PROVISIONS-CHARGES]
sources: [maquette/src/lib/finance.ts, maquette/src/lib/annual.ts, maquette/src/lib/lotAccounts.ts, maquette/src/screens/ComptaPlus.tsx, maquette/src/data/accounting.ts]
---

# Provisions sur charges conservées et régularisation annuelle

> **En bref** : les charges payées chaque mois par le locataire sont des provisions. L'agence les garde pour régler les charges de copropriété ; elles ne sont pas reversées. Une fois par an, on compare provisions et charges réelles.

## Ce qu'il faut savoir
Une **provision sur charges** est une avance mensuelle sur les charges de l'immeuble. Le montant réel n'est connu qu'en fin d'exercice, par le décompte du syndic.

**Chaque mois**, la part charges d'un paiement reste sur le compte mandant. Le relevé du propriétaire l'affiche : « Provisions sur charges conservées · pour régler les charges de copropriété ». Elle n'entre pas dans son net.

Dans la justification du compte mandant, elles forment le poste « Provisions sur charges · Pour la régularisation annuelle ».

**Une fois par an**, la régularisation compare, par locataire, les provisions versées (charges mensuelles × 12) et les charges réelles réparties d'après les tantièmes transmis par le syndic.
- Solde positif : à rembourser au locataire.
- Solde négatif : à réclamer au locataire.

Le décompte est envoyé au locataire et le solde est ajouté à sa prochaine échéance.

**Charges récupérables.** Par défaut, « Entretien courant », « Énergie (parties communes) » et « Ascenseur » sont proposées comme récupérables (à la charge du locataire). Ce traitement est un paramètre de l'agence : jamais déduit automatiquement.

## Dans LocMate
- Part charges : `chargesPart` de `lotStatement` (`maquette/src/lib/finance.ts`) ; `chargesKept` (`maquette/src/lib/lotAccounts.ts`) ; ligne du relevé (`ownerMonthDetail`, `maquette/src/lib/annual.ts`).
- Finances › Loyers › « Régularisation des charges » (« Exercice 2025 · tous les immeubles », « Provisions versées », « Charges réelles », « Solde global ») : `Regularisation` dans `maquette/src/screens/ComptaPlus.tsx`.
- Catégories : `CATEGORIES`, `CATEGORY_DEFAULT_PAYER` (`maquette/src/data/accounting.ts`).
