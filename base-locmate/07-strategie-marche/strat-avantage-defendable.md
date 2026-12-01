---
id: STRAT-AVANTAGE-DEFENDABLE
titre: L'avantage défendable : le savoir monégasque et la proximité des agences
rubrique: 07-strategie-marche
statut: acquis
mis_a_jour: 2026-11-27
liens: [STRAT-CONCURRENCE, STRAT-PROPOSITION-VALEUR, STRAT-DESIGN-PARTNERS, DROIT-TROIS-REGIMES, COMPTA-RAPPROCHEMENT]
sources: [memory/project-locmate.md, memory/project-base-connaissances.md, "LP LOCMATE/index.html", LocMate_Rapport_Strategique_MVP_Pilotes_Pricing.pdf, how-to-get-an-edge-on-your-market-before-product-is-even-built.pdf]
---

# L'avantage défendable : le savoir monégasque et la proximité des agences

> **En bref** : ce qui protège LocMate n'est pas une fonction, c'est le savoir propre à Monaco (droit, comptabilité, banques) et le lien avec les agences de la place. Un éditeur français devrait tout réapprendre ; LocMate le capitalise dans sa base de connaissances.

## Ce qu'il faut savoir
**Les règles monégasques.** Les régimes de location (secteur libre, secteur protégé, loi n° 1.235), les modèles de contrat et leurs paramètres sont propres à Monaco. Les outils français ne les prévoient pas.

**Les banques monégasques.** Monaco est hors du champ de la DSP2 (la directive européenne qui oblige les banques à ouvrir leurs données). En octobre 2026, un seul de ses 59 établissements était accessible par un agrégateur. LocMate s'appuie donc sur l'import des relevés (CAMT.053, MT940 ou CSV) et une référence unique par bail. Ce travail est un savoir-faire en soi.

**La comptabilité.** Selon la landing page, la logique comptable a été développée avec l'appui d'un cabinet comptable à Monaco.

**La proximité.** Le produit est construit avec des agences locales. Dans un marché où tout le monde se connaît, les premières agences converties deviennent des références qui ouvrent les suivantes.

**La base de connaissances.** Depuis le 27/11/2026, ce savoir est écrit dans `base-locmate/`. Le fondateur la voit comme une barrière à l'entrée : un savoir propre, lisible par l'équipe et par Claude.

## Chiffres, délais, cas
| Barrière | Pourquoi un concurrent la franchit mal |
|---|---|
| Droit locatif monégasque | Régimes et contrats propres à la Principauté |
| Accès bancaire | Hors DSP2 ; 1 établissement sur 59 accessible par agrégateur (oct. 2026) |
| Comptes mandants et relevés | Règles comptables locales, appui d'un cabinet monégasque |
| Références locales | Petit marché, bouche-à-oreille |
| Savoir écrit | Base de connaissances interne |

## Dans LocMate
Paramètres des contrats éditables dans Paramètres (store `contractParams`), configuration par secteur (`config/sectors.json`). Import des relevés dans Finances. Le savoir métier : `base-locmate/`.
