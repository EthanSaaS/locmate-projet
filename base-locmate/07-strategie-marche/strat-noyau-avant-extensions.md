---
id: STRAT-NOYAU-AVANT-EXTENSIONS
titre: Le noyau avant les extensions : ce qu'on vend, ce qu'on montre
rubrique: 07-strategie-marche
statut: acquis
mis_a_jour: 2026-11-27
liens: [STRAT-PROPOSITION-VALEUR, STRAT-MODULES-AUTOMATISATION, PROD-MVP-PERIMETRE, STRAT-DEMO-EN-DIRECT]
sources: [LocMate_Rapport_Strategique_MVP_Pilotes_Pricing.pdf, Charte_succes_LocMate.pdf, memory/project-demo-mvp.md]
---

# Le noyau avant les extensions : ce qu'on vend, ce qu'on montre

> **En bref** : on vend d'abord le cœur de la gestion locative (biens, baux, loyers, relances, rapprochement, reversements, relevés). Messagerie, application mobile, planning et portails restent une vision à montrer, pas une promesse.

## Ce qu'il faut savoir
Le noyau est le moteur économique du MVP (la première version vendue). Sa fiabilité et sa capacité à remplacer Excel priment sur le nombre de fonctions.

La messagerie et l'envoi centralisé de documents sont présentés comme la suite. On les montre en démo et on recueille des retours avant d'investir.

L'application mobile agence ne se fera que si les pilotes révèlent une douleur fréquente sur le terrain. Ce serait alors une application compagnon légère.

Planning, carte, portail artisans et incidents complexes : on garde les idées, sans les mettre dans le message de vente.

Règle de roadmap : une brique n'est priorisée que si le noyau est adopté, utilisé, jugé utile et susceptible d'être payé. Le calendrier seul ne suffit pas.

## Chiffres, délais, cas
| Bloc | Statut commercial |
|---|---|
| Référentiel biens, locataires, propriétaires ; baux monégasques | Noyau, à faire adopter |
| Loyers, échéances, impayés, relances | Noyau |
| Rapprochement des encaissements (relevés importés) | Noyau |
| Reversements propriétaires et relevés de gérance | Noyau |
| Messagerie, notifications, envoi de documents | Vision, à tester en démo |
| Application mobile agence | Seulement si les pilotes le demandent |
| Planning, carte, portail artisans, incidents complexes | Idées gardées, hors message principal |

Hors périmètre du pilote selon la charte : applications mobiles, messagerie avancée, portails et fonctions secondaires.

## Dans LocMate
L'édition MVP de la maquette applique cette règle : sans planning, offres, portails, incidents ni applications ; Messages porte la mention « À venir ». Voir `maquette/src/lib/edition.ts` et `maquette/src/lib/access.ts` (`MVP_OFF`).
