---
id: STRAT-ENCAISSEMENT-ABONNEMENTS
titre: Encaisser les abonnements depuis Monaco, sans Stripe
rubrique: 07-strategie-marche
statut: à trancher
mis_a_jour: 2026-11-27
liens: [STRAT-GRILLE-TARIFAIRE, STRAT-OFFRE-FONDATEUR]
sources: [memory/project-abonnement-paiement.md]
---

# Encaisser les abonnements depuis Monaco, sans Stripe

> **En bref** : la société éditrice de LocMate sera immatriculée à Monaco. Stripe n'inscrit probablement pas les sociétés monégasques. La piste retenue est un « merchant of record » comme Paddle ou Polar, avec l'abonnement géré chez nous.

## Ce qu'il faut savoir
Un « merchant of record » est un prestataire qui vend en son nom, encaisse et gère la TVA à notre place.

Décision du 17/11/2026 : la société sera immatriculée à Monaco.

Monaco n'apparaissait pas dans les listes de pays de Stripe vues en novembre 2026. On ne promet donc pas Stripe.

L'architecture prévue est découplée. L'état de l'abonnement et les droits par offre sont stockés chez LocMate. Le paiement se fait sur la page du prestataire, qui prévient notre serveur. Un seul module « prestataire », remplaçable.

## Chiffres, délais, cas
| Option | Ce qu'on sait |
|---|---|
| Stripe | Monaco absent des listes vues ; à confirmer sur stripe.com/global |
| Paddle | Accepte partout sauf pays sanctionnés |
| Polar | Monaco listé pour les versements |
| Prélèvement SEPA | Possible plus tard : Monaco est en zone SEPA |
| Banque monégasque de la société | Possible plus tard |

TVA : Monaco suit le régime français (20 %).

## Dans LocMate
Pas encore construit : la maquette n'a pas de moteur de facturation.

## À trancher
- Quel prestataire : Paddle, Polar, ou un autre ?
- Faut-il confirmer définitivement l'absence de Stripe pour Monaco ?
