---
id: PROD-OFFRES
titre: Trois offres, selon ce que l'agence veut arrêter de faire
rubrique: 06-produit
statut: à trancher
mis_a_jour: 2026-11-27
liens: [PROD-OFFRE-CENTRALISER, PROD-OFFRE-AUTOMATISER, PROD-OFFRE-CONNECTER, PROD-DROITS-OFFRE-ROLE, PROD-PAIEMENT-ABONNEMENTS, STRAT-GRILLE-TARIFAIRE]
sources: [maquette/src/lib/access.ts, maquette/src/screens/Landing.tsx, memory/project-locmate.md]
---

# Trois offres, selon ce que l'agence veut arrêter de faire

> **En bref** : Centraliser (149 €), Automatiser (279 €, recommandée) et Connecter (479 €), en HT par mois, 50 lots inclus. Chaque offre contient la précédente.

## Ce qu'il faut savoir
Chaque offre porte un verbe et une promesse : ce que l'agence n'aura plus à faire.

Le prix grandit avec le portefeuille. Au-delà de 50 lots, chaque lot en plus est facturé selon l'offre.

Formule : prix mensuel HT = prix de base + (lots − 50) × prix du lot supplémentaire, si le nombre de lots dépasse 50.

Changer d'offre ne supprime aucune donnée. Il n'y a ni essai gratuit ni moteur de facturation dans la maquette.

## Chiffres, délais, cas
| Offre | Promesse | Base HT / mois | Lot en plus | Exemple 116 lots |
|---|---|---|---|---|
| Centraliser | « Arrêtez de chercher. » | 149 € | 2 € | 281 € |
| Automatiser (recommandée) | « Arrêtez de répéter. » | 279 € | 3,50 € | 510 € |
| Connecter | « Arrêtez de courir après tout le monde. » | 479 € | 5 € | 809 € |

Le « coût effectif par lot » affiché = prix de l'abonnement ÷ nombre de lots (différent du prix du lot supplémentaire).

## Dans LocMate
- Prix et contenu : uniquement dans `maquette/src/lib/access.ts` (`PRICING`, `priceFor`, `perLot`, `PLANS`).
- Page d'accueil publique de la maquette : « Trois offres, selon ce que vous voulez arrêter de faire. », curseur « Combien de lots gérez-vous ? », badge « Notre recommandation » sur Automatiser (`maquette/src/screens/Landing.tsx`).
- Paramètres › « Ce que comprend chaque offre » : tableau de comparaison.
- L'édition MVP n'affiche aucune offre (voir PROD-MVP-PERIMETRE).

## À trancher
- Les prix sont une « hypothèse commerciale de la maquette » ; la landing les dit « indicatifs ». La grille définitive n'est pas arrêtée (le cadrage initial parlait de 500 à 1 000 € par mois et par agence).
