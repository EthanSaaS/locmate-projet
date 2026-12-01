---
id: STRAT-GRILLE-TARIFAIRE
titre: La grille tarifaire : ce qui est dans la maquette et ce qui est envisagé
rubrique: 07-strategie-marche
statut: à trancher
mis_a_jour: 2026-11-27
liens: [STRAT-PRINCIPES-PRIX, STRAT-OFFRE-FONDATEUR, STRAT-MODULES-AUTOMATISATION, PROD-OFFRES]
sources: [maquette/src/lib/access.ts, memory/project-locmate.md, LocMate_Rapport_Strategique_MVP_Pilotes_Pricing.pdf, conseil-locmate/business.md, conseil-locmate/sessions/2026-11-06-prix-mvp-et-modules/verdict.md]
---

# La grille tarifaire : ce qui est dans la maquette et ce qui est envisagé

> **En bref** : la maquette affiche trois offres (Centraliser 149 €, Automatiser 279 €, Connecter 479 € HT). La stratégie de lancement parle d'un prix unique de 390 € par mois. Les deux ne sont pas encore alignés : le prix n'est pas arrêté.

## Ce qu'il faut savoir
La maquette porte trois offres depuis la v22 (21/10/2026). Chacune inclut 50 lots ; au-delà, chaque lot coûte un supplément.

Les prix ont beaucoup bougé en octobre et novembre. L'historique ci-dessous évite de reprendre un ancien chiffre par erreur.

La note stratégique du 03/11/2026 et le conseil simulé du 06/11/2026 raisonnent avec un prix unique pour le noyau, puis des modules. Ce n'est pas la logique à trois offres de la maquette.

L'édition MVP de la maquette (celle des démos) n'affiche plus aucune offre depuis le 27/11/2026.

## Chiffres, délais, cas
Offres de la maquette (v22, en vigueur dans le code) :

| Offre | Prix HT par mois | Lots inclus | Lot en plus | Promesse |
|---|---|---|---|---|
| Centraliser | 149 € | 50 | 2 € | « Arrêtez de chercher. » |
| Automatiser (recommandée) | 279 € | 50 | 3,50 € | « Arrêtez de répéter. » |
| Connecter | 479 € | 50 | 5 € | « Arrêtez de courir après tout le monde. » |

Historique des prix :

| Date | Proposition | Source |
|---|---|---|
| Oct. 2026 | 500 à 1 000 € par mois | Mémoire projet |
| 19/10/2026 (v12) | Essential 299 € / Automate 599 € / Performance 999 € + Enterprise sur devis | Mémoire projet |
| 19/10/2026 (v15) | Performance passe à 899 € | Mémoire projet |
| 21/10/2026 (v22) | Centraliser 149 / Automatiser 279 / Connecter 479 € HT | `lib/access.ts` |
| 03/11/2026 | Fondateur 290–390 € (12 mois), puis standard 590–990 € | Note stratégique |
| 06/11/2026 | Fondateur : 390–490 € pour le MVP | Fiche du conseil |
| 06/11/2026 | 390 € catalogue, 290 € pour 2 pilotes, 490 € seulement après mesure | Conseil simulé |

## Dans LocMate
Prix dans `PRICING` (`maquette/src/lib/access.ts`), avec `INCLUDED_LOTS = 50`. Écrans : page d'accueil de la maquette (`Landing.tsx`) puis inscription (`Signup.tsx`). Pas d'essai gratuit, pas de moteur de facturation.

## À trancher
- Quel prix catalogue : 390 € unique (conseil simulé), la fourchette 590–990 € (note), ou les trois offres 149/279/479 € (maquette) ?
- L'unité facturée : par agence, par périmètre, avec des lots inclus ?
- Garde-t-on la logique à trois offres, ou un prix unique pour le noyau plus des modules ?
