---
id: PROD-PAIEMENT-ABONNEMENTS
titre: Encaisser les abonnements sans Stripe
rubrique: 06-produit
statut: à trancher
mis_a_jour: 2026-11-27
liens: [PROD-OFFRES, PROD-SOUSCRIPTION, PROD-DROITS-OFFRE-ROLE, PROD-HEBERGEMENT]
sources: [memory/project-abonnement-paiement.md, maquette/src/lib/access.ts]
---

# Encaisser les abonnements sans Stripe

> **En bref** : la société éditrice sera immatriculée à Monaco, où Stripe n'inscrit pas de société. La piste est un « merchant of record » (Paddle ou Polar), avec l'état de l'abonnement gardé chez LocMate.

## Ce qu'il faut savoir
**Décision du 17/11/2026** : la société est immatriculée à Monaco. Ne pas promettre Stripe.

Un « merchant of record » est un prestataire qui vend en son nom pour le compte de l'éditeur : il encaisse, gère la TVA et reverse.

**Pistes** :
| Option | Situation |
|---|---|
| Paddle | Accepte partout sauf pays sanctionnés |
| Polar | Monaco listé pour les versements |
| Plus tard | Prélèvement SEPA (Monaco est en zone SEPA) ou encaissement par la banque monégasque de la société |

**TVA** : Monaco applique le régime français (20 %).

**Architecture voulue** : l'état de l'abonnement et les droits par offre (Centraliser, Automatiser, Connecter) sont stockés chez LocMate ; le paiement se fait sur la page hébergée du prestataire ; le prestataire prévient le serveur par webhook (un appel automatique) ; un seul module « prestataire » remplaçable.

## Dans LocMate
Rien de branché : la maquette n'a ni paiement ni moteur de facturation. L'offre viendra du service d'abonnement côté serveur, et le sélecteur d'offre de démo sera désactivé (`DEMO_MODE` dans `maquette/src/lib/access.ts`).

## À trancher
- Choix du prestataire (Paddle, Polar ou autre).
- Absence de Monaco chez Stripe à confirmer sur stripe.com/global.
