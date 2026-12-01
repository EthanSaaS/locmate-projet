---
id: STRAT-DOULEURS-AGENCES
titre: Les douleurs des agences : ressaisies, Excel et tâches répétées chaque mois
rubrique: 07-strategie-marche
statut: acquis
mis_a_jour: 2026-11-27
liens: [STRAT-PROPOSITION-VALEUR, STRAT-MESURE-AVANT-APRES, STRAT-CIBLES-AGENCES]
sources: [LocMate_Rapport_Strategique_MVP_Pilotes_Pricing.pdf, Charte_succes_LocMate.pdf, conseil-locmate/business.md, maquette/src/lib/access.ts, prospection-locmate/lib/core.js]
---

# Les douleurs des agences : ressaisies, Excel et tâches répétées chaque mois

> **En bref** : la gestion locative monégasque repose encore sur beaucoup de tâches manuelles. Loyers, relances, rapprochements et reversements reviennent chaque mois et prennent du temps. Un agent dit y passer au moins 40 % de son temps.

## Ce qu'il faut savoir
La douleur ciblée est récurrente : elle revient chaque mois. C'est ce qui rend le gain mesurable et répété.

Les sources nomment toujours les mêmes tâches : baux, loyers et échéances, relances d'impayés, rapprochement des encaissements, reversements aux propriétaires et relevés de gérance.

La cause est double. Les logiciels actuels sont généralistes et mal adaptés à Monaco. Les agences compensent avec des fichiers Excel, d'où les ressaisies.

Un agent a dit consacrer au moins 40 % de son temps à la gestion locative, le reste à la vente. C'est un seul témoignage.

Le temps libéré pour la vente est sans doute le meilleur argument de valeur. Le conseil simulé note qu'il n'a pas encore été testé.

## Chiffres, délais, cas
| Douleur | Formulation des sources |
|---|---|
| Recherche d'information | « Chercher un bail ou une facture dans plusieurs dossiers. » |
| Excel parallèles | « Multiplier les tableaux Excel pour suivre les loyers. » |
| Rapprochement | « Perdre du temps à rapprocher les paiements et les biens. » |
| Ressaisie | « Ressaisir les mêmes informations pour préparer un bail. » |
| Appels et relances | « Recevoir plusieurs appels simplement pour connaître l'avancement d'une demande. » |

Valeur estimée par le conseil simulé : 40 % d'un temps plein, soit environ 64 h par mois, à plus de 35 € l'heure, soit 2 240 € de travail par mois. 10 heures gagnées valent environ 350 € par mois.

## Dans LocMate
Les phrases « Fini… » viennent des offres de la maquette (`noMore` dans `maquette/src/lib/access.ts`). La relance de prospection demande à chaque agence « quelle tâche manuelle vous prend le plus de temps » (`prospection-locmate/lib/core.js`).
