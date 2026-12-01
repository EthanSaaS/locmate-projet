---
id: PROD-EQUIPE-PLANNING
titre: Équipe et planning
rubrique: 06-produit
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROD-OFFRE-CONNECTER, PROD-DROITS-OFFRE-ROLE, PROD-CARTE-MODULES]
sources: [maquette/src/screens/Pilotage.tsx, maquette/src/screens/Planning.tsx, memory/project-locmate.md]
---

# Équipe et planning

> **En bref** : le Planning met rendez-vous, interventions, tâches et échéances au même endroit. L'espace Équipe donne un responsable à chaque bien, tâche et demande (offre Connecter).

## Ce qu'il faut savoir
**Équipe**, pensée pour 2 à 5 collaborateurs : « Chaque bien, chaque tâche et chaque demande ont un responsable. »

Attribuer un portefeuille est une responsabilité, pas un droit d'accès. Les droits restent ceux du rôle.

Onglets : Portefeuilles, Tâches, Boîte commune, Biens attribués, Règles. Chaque portefeuille a un principal et un remplaçant ; on gère passations et absences. Les incidents s'attribuent automatiquement selon les règles.

**Planning** : vues Semaine, Équipe (une ligne par collaborateur, absences et remplaçants) et Liste ; à droite, ce qui attend encore une date.

## Dans LocMate
- `maquette/src/screens/Pilotage.tsx` (`/equipe`, droit `team_management`, admin) ; attribution `lib/team.ts` (testé).
- `maquette/src/screens/Planning.tsx` (`/planning`).
- Édition MVP : Planning et Équipe retirés.
