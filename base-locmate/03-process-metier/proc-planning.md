---
id: PROC-PLANNING
titre: Le planning de l'agence
rubrique: 03-process-metier
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-EQUIPE-PORTEFEUILLES, AUTO-PLANNING, PROC-VIE-DU-BAIL]
sources: [maquette/src/lib/planning.ts, maquette/src/screens/Planning.tsx, maquette/src/store/store.ts]
---

# Le planning de l'agence

> **En bref** : un seul planning réunit les rendez-vous saisis et tout ce qui a déjà une date dans LocMate : interventions, tâches, échéances de bail, dates limites. À droite, la liste de ce qui attend encore une date.

## Ce qu'il faut savoir
L'agence saisit ses rendez-vous : visite, état des lieux, autre rendez-vous. Le reste est calculé.

Le locataire peut confirmer sa présence ou demander un autre moment depuis son application.

Les échéances de bail sont regroupées par type et par jour : une ligne « 97 × avis d'échéance à envoyer » plutôt que 97 lignes.

Une tâche en retard s'affiche à la date du jour.

Ce qui attend une date : les interventions sans rendez-vous (avec le nombre de créneaux donnés par le locataire) et les états des lieux de sortie des baux en préavis.

## Chiffres, délais, cas
| Type | D'où vient la date |
|---|---|
| Visite, état des lieux, rendez-vous | Saisi par l'agence |
| Intervention | Rendez-vous de l'artisan (1 h par défaut) |
| Tâche | Échéance de la tâche |
| Échéance de bail | Date d'apparition de la tâche de bail |
| Date limite | Restitution du dépôt de garantie, facture fournisseur à payer |

Vues : Semaine, Équipe (une ligne par collaborateur, absences et remplaçants), Liste.

## Dans LocMate
Écran « Planning ». Même source pour le planning du bureau, l'application de l'agence et celle du locataire.
Fichiers : `maquette/src/lib/planning.ts` (`usePlanEvents`, `useToPlan`), `maquette/src/screens/Planning.tsx`.
