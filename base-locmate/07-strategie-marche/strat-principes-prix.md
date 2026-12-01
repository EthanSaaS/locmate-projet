---
id: STRAT-PRINCIPES-PRIX
titre: Les principes de prix : abonnement fixe, prix par la valeur, un seul prix public
rubrique: 07-strategie-marche
statut: acquis
mis_a_jour: 2026-11-27
liens: [STRAT-GRILLE-TARIFAIRE, STRAT-OFFRE-FONDATEUR, STRAT-MODULES-AUTOMATISATION, STRAT-CONCURRENCE]
sources: [LocMate_Rapport_Strategique_MVP_Pilotes_Pricing.pdf, conseil-locmate/sessions/2026-11-06-prix-mvp-et-modules/verdict.md, conseil-locmate/sessions/2026-11-06-prix-mvp-et-modules/round-1.md, how-to-get-an-edge-on-your-market-before-product-is-even-built.pdf]
---

# Les principes de prix : abonnement fixe, prix par la valeur, un seul prix public

> **En bref** : LocMate se vend par abonnement mensuel fixe, pas en pourcentage des loyers. Le prix se justifie par le temps gagné, pas par le prix des concurrents. Dans un petit marché, il n'y a qu'un prix public.

## Ce qu'il faut savoir
**Abonnement fixe.** La note du 03/11/2026 déconseille un pourcentage des loyers ou du chiffre d'affaires. Ce modèle ouvre trop tôt des discussions sur la base de calcul et les exceptions. Un prix fixe est plus lisible et facilite le test commercial.

**Prix par la valeur.** Le prix se compare au temps rendu à l'agence, pas aux 150–250 € des solutions françaises. 10 heures gagnées par mois à plus de 35 € l'heure valent plus de 350 € par mois.

**Un seul prix public.** Les agences se connaissent. Deux prix annoncés en même temps se sauraient et coûteraient la crédibilité. C'est pourquoi le test d'un prix plus haut (490 €) a été écarté avant toute mesure.

**Ne pas ancrer le marché trop bas.** Le prix fondateur récompense les premiers partenaires, mais il est limité dans le temps. Le catalogue ne descend pas au prix des pilotes.

**Le prix se décide avec les clients.** Selon le principe des « design partners », le modèle de prix sort des premiers clients, pas d'un tableur.

## Chiffres, délais, cas
| Repère | Valeur |
|---|---|
| Solutions françaises (ancre) | 150 à 250 € par mois |
| Coût horaire à Monaco | « nettement supérieur à 35 € » (fondateur) |
| Valeur de 10 h par mois | environ 350 € |
| Plafond de prix des modules (conseil simulé) | 30 % de la valeur mesurée |

## Dans LocMate
Les prix ne vivent qu'à un seul endroit de la maquette : `PRICING`, `priceFor` et `perLot` dans `maquette/src/lib/access.ts`. Il n'y a pas de moteur de facturation.
