---
id: STRAT-ACCROCHES
titre: Les accroches : une phrase propre à chaque agence, vérifiée sur son site
rubrique: 07-strategie-marche
statut: acquis
mis_a_jour: 2026-11-27
liens: [STRAT-SEQUENCE-EMAILS, STRAT-OUTIL-PROSPECTION, STRAT-PROPOSITION-VALEUR]
sources: [memory/project-prospection.md, prospection-locmate/data/agences.csv, prospection-locmate/lib/core.js]
---

# Les accroches : une phrase propre à chaque agence, vérifiée sur son site

> **En bref** : le premier e-mail contient une phrase écrite pour l'agence, tirée de ce qu'elle met en avant sur son site. Elle relie ce point à ce que LocMate simplifie. 32 agences ont une accroche, relue sur la page source.

## Ce qu'il faut savoir
L'accroche s'insère au milieu du premier e-mail, à la place de `{{accroche}}`. Sans accroche, la ligne disparaît.

Forme définitive (17/11/2026) : « On a notamment vu que votre agence … » Pas de nom d'agence dans la phrase.

Elle relie un point vu sur le site à un gain : « C'est justement ce type de suivi qu'on souhaite faciliter, en réduisant le temps consacré aux tâches administratives. »

On ne promet dans une accroche que des fonctions citées sur la landing page. Jamais la note interne brute.

Chaque accroche a été recontrôlée sur le site de l'agence le 17/11/2026 : 31 confirmées, une non relue (site en erreur ce jour-là).

## Chiffres, délais, cas
| Donnée relevée sur les 101 sites (13/11/2026) | Usage |
|---|---|
| Téléphone | Fiche agence |
| Gestion locative (`oui` / `nm` / à vérifier) | Cibler en priorité |
| Note interne | Contexte, jamais copiée telle quelle |
| Accroche | 32 agences |

## Dans LocMate
Dans l'outil, Prospection › Messages › étape 2 « phrase propre à l'agence ». Le bouton « Proposer une phrase » (artefact seulement) fait rédiger Claude d'après la note, en imitant les accroches déjà marquées « prêt ». Relevé : `prospection-locmate/data/recherche.py`.
