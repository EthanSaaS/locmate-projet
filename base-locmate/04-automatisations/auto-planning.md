---
id: AUTO-PLANNING
titre: Remplir le planning tout seul
rubrique: 04-automatisations
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-PLANNING, PROC-EQUIPE-PORTEFEUILLES]
sources: [maquette/src/lib/planning.ts]
---

# Remplir le planning tout seul

> **En bref** : le planning se remplit de tout ce qui a déjà une date dans LocMate, attribue chaque événement au bon responsable et met le remplaçant pendant une absence.

## Ce qu'il faut savoir
**Déclencheur.** Toute date existante : rendez-vous d'artisan, tâche, tâche de bail, date limite de restitution du dépôt, facture à payer.

**Ce que LocMate fait.** Place chaque événement au bon jour, regroupe les échéances de bail par type et par jour, attribue l'intervention au responsable du logement à cette date, affiche le remplaçant si le responsable est absent. Liste à part ce qui attend une date (interventions sans rendez-vous, états des lieux de sortie des baux en préavis).

**Garde-fou.** Le planning n'agit pas : il montre. Les interventions n'apparaissent que si l'offre comprend le suivi des incidents.

## Dans LocMate
Écran « Planning », application de l'agence, application du locataire.
Fichier : `maquette/src/lib/planning.ts` (`usePlanEvents`, `useToPlan`).
