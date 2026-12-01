---
id: STRAT-CONSEIL-SIMULE
titre: Le conseil simulé : des avis d'IA, à ne pas confondre avec les vrais conseils
rubrique: 07-strategie-marche
statut: acquis
mis_a_jour: 2026-11-27
liens: [STRAT-OFFRE-FONDATEUR, STRAT-PROGRAMME-PILOTES, STRAT-CALENDRIER-JALONS]
sources: [conseil-locmate/README.md, conseil-locmate/business.md, conseil-locmate/sessions/2026-11-06-maquette-ou-pilotes/verdict.md, conseil-locmate/sessions/2026-11-06-prix-mvp-et-modules/verdict.md, LocMate_Rapport_Strategique_MVP_Pilotes_Pricing.pdf]
---

# Le conseil simulé : des avis d'IA, à ne pas confondre avec les vrais conseils

> **En bref** : `conseil-locmate/` est un outil où des conseillers simulés par IA débattent d'une décision et rendent un verdict noté. Deux séances ont eu lieu le 06/11/2026. Leurs verdicts sont des recommandations, pas des décisions, et ne viennent pas des vraies personnes.

## Ce qu'il faut savoir
L'outil s'appelle « Roast Room ». Chaque siège imite une personnalité publique à partir de ses contenus publics. Ce ne sont pas ces personnes et elles ne parlent pas pour elles.

Les vraies recommandations de Guillaume Moubeche sont celles résumées dans la note stratégique du 03/11/2026. Le siège « Moubeche » du conseil est une simulation : le vrai Guillaume Moubeche n'a pas vu ces avis.

Les verdicts reposent sur des faits donnés par le fondateur et non vérifiés : ~150 agences, aucun logiciel adapté, coût horaire, 40 % du temps.

Un verdict ne devient une décision que si le fondateur le retient. La fiche du conseil le dit : le plan pilote « remplace, si le fondateur la retient, les 8 semaines gratuites de la note ».

## Chiffres, délais, cas
| Séance (06/11/2026) | Sièges | Verdict | Décision recommandée |
|---|---|---|---|
| Maquette ou pilotes | Moubeche, Graham, Rochebrochard, Buffett (simulés) | GO WITH CONDITIONS, confiance 8/10 | Signer une lettre d'une page avec 2 agences, puis un mois en parallèle sans mouvement de fonds, avant de construire le noyau. Arrêter de peaufiner la maquette. |
| Prix du MVP et des modules | Hormozi, Moubeche, Graham, Buffett (simulés) | GO WITH CONDITIONS, confiance 6/10 | 390 € catalogue, 290 € pour 2 pilotes pendant 12 mois, mois 1 gratuit et chronométré, remboursement plafonné à un mois, modules et 490 € après mesure. |

Scores de la séance « maquette ou pilotes » : construire d'abord 1,9 ; signer d'abord 7,5 ; pilote manuel 7,5 ; continuer la maquette 0,7.

Scores de la séance « prix » : 390 € + pilote + modules 7,0 ; 490 € d'entrée 4,1 ; 290 € puis hausses 3,4 ; prix unique qui monte 4,3.

## Dans LocMate
Outil : `conseil-locmate/` (lancement par `Lancer le conseil.command`). Séances dans `conseil-locmate/sessions/2026-11-06-*/` (`brief.md`, `verdict.md`, `cruxes.json`). Les séances « example » sont des exemples livrés avec l'outil, sans lien avec LocMate.
