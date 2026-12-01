---
id: AUTO-ALERTES-BAIL
titre: Faire apparaître les tâches du bail au bon moment
rubrique: 04-automatisations
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-VIE-DU-BAIL, PROC-ECHEANCE-BAIL, AUTO-INDEXATION, AUTO-AVIS-ECHEANCE, AUTO-ALERTES-ASSURANCE]
sources: [maquette/src/lib/leaseTasks.ts, maquette/src/domain/lease.ts, mémoire project-locmate (v33, 2026-10-23)]
---

# Faire apparaître les tâches du bail au bon moment

> **En bref** : pour chaque bail actif, LocMate calcule quand afficher quatre tâches (échéance, indexation, avis d'échéance, assurance) et les garde dans « À faire aujourd'hui » jusqu'à ce qu'un agent les traite.

## Ce qu'il faut savoir
**Déclencheur.** La date du jour atteint la date d'apparition calculée depuis les règles du bail.

**Ce que LocMate fait.** Crée la tâche, la marque « en retard » quand la date clé est passée, et la retire quand elle est traitée (avec qui, quand et la décision). Il calcule aussi, à la création du bail, les alertes futures : première indexation et révisions, décision sur le préavis, fin du bail, renouvellement, assurance, carte de séjour, changement de fréquence, démarches Direction de l'Habitat.

**Garde-fou.** Aucune action juridique automatique : l'alerte rappelle, l'agent décide. Les baux repris utilisent les règles par défaut (préavis 3 mois, alerte 1 mois avant).

## Chiffres, délais, cas
| Tâche | Apparaît | En retard quand |
|---|---|---|
| Bail à échéance · décision | Fin − préavis − 1 mois | Date limite du préavis passée |
| Indexation à appliquer | Révision − 1 mois | Date de révision atteinte |
| Avis d'échéance à envoyer | Période − 20 jours | — |
| Attestation d'assurance à demander | Expiration − 1 mois | Expiration passée |

## Dans LocMate
Bloc « À faire aujourd'hui » de la Carte, Planning (lignes « Échéance de bail »).
Fichiers : `maquette/src/lib/leaseTasks.ts` (`leaseTasks`), `maquette/src/domain/lease.ts` (`scheduleAlerts`), `markLeaseTask` dans `maquette/src/store/store.ts`.
