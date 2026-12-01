---
id: STRAT-DEMO-EN-DIRECT
titre: La démo en direct : montrer le MVP, pas toute la vision
rubrique: 07-strategie-marche
statut: acquis
mis_a_jour: 2026-11-27
liens: [STRAT-RESERVATION-DEMO, STRAT-NOYAU-AVANT-EXTENSIONS, PROD-MVP-PERIMETRE]
sources: [memory/project-demo-mvp.md, memory/feedback-mvp-telecharger.md]
---

# La démo en direct : montrer le MVP, pas toute la vision

> **En bref** : depuis le 20/11/2026, les démos se font uniquement en direct, en 30 minutes, sur une édition réduite de la maquette. Le prospect voit l'application à son nom ; le script reste dans une deuxième fenêtre.

## Ce qu'il faut savoir
Décision du 20/11/2026 : plus de démo « à la carte », plus de démo interactive envoyée après le rendez-vous.

L'édition MVP ne montre que ce qui sera vraiment livré au départ. Messages apparaît avec la mention « À venir ».

Depuis le 27/11/2026, l'édition MVP retire aussi : planning, offres, import de données, incidents, portails et applications mobiles, missions terrain, équipe, et toute mention d'espace locataire ou propriétaire.

On ne promet pas d'envoi direct aux locataires : les avis d'échéance se téléchargent, ils ne s'« envoient » pas via l'application.

La démo est personnalisée : nom de la personne, nom de l'agence et logo apparaissent dans l'application et les documents.

## Chiffres, délais, cas
| Montré | Retiré de la démo |
|---|---|
| Carte, Finances, fiche du bien, parcours locatif | Planning, offres, import de données |
| Installation de l'agence (onboarding) | Incidents, portails, applications mobiles |
| Messages en « À venir » | Équipe, missions terrain |

## Dans LocMate
Édition MVP : `maquette/src/lib/edition.ts` (`npm run build:mvp`), retraits dans `MVP_OFF` de `maquette/src/lib/access.ts`, scénarios et textes à dire dans `maquette/src/ui/Presenter.tsx` (`SCENARIOS`). Artefact « LocMate · Démo MVP » ; chaque onglet choisit « Écran partagé » ou « Présentateur ».
