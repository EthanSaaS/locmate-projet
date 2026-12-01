---
id: AUTO-CALENDRIER-ALERTES
titre: Rappeler les rendez-vous fixes du mois
rubrique: 04-automatisations
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-CALENDRIER-DU-MOIS, AUTO-AVIS-ECHEANCE, AUTO-REVERSEMENTS]
sources: [maquette/src/lib/monthCalendar.ts, maquette/src/data/calendar.ts]
---

# Rappeler les rendez-vous fixes du mois

> **En bref** : à partir des jours choisis par l'agence (avis, reversements, rapprochements), LocMate affiche une alerte le jour J, puis « en retard » tant que ce n'est pas fait.

## Ce qu'il faut savoir
**Déclencheur.** La date du jour atteint un des quatre jours du calendrier du mois.

**Ce que LocMate fait.** Calcule les dates du mois en cours (et les rapprochements du mois précédent qui tombent ce mois-ci). Donne un état à chacune : fait, aujourd'hui, en retard, à venir. Remonte celles du jour et en retard en alertes sur la Carte.

**Garde-fou.** L'alerte ne fait rien à la place de l'agence. Les avis et le rapprochement bancaire se marquent faits à la main ; les reversements sont faits quand plus aucun virement n'est prêt.

## Dans LocMate
Alertes de la Carte, suivi chronologique du mois dans Finances, Paramètres › Calendrier du mois.
Fichiers : `maquette/src/lib/monthCalendar.ts` (`useMonthCalendar`), `maquette/src/data/calendar.ts`.
