---
id: AUTO-TACHES-EQUIPE
titre: Créer les tâches de l'équipe chaque matin (règles automatiques)
rubrique: 04-automatisations
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-EQUIPE-PORTEFEUILLES, AUTO-NOTIFICATIONS-INCIDENT]
sources: [maquette/src/store/store.ts, maquette/src/screens/Pilotage.tsx]
---

# Créer les tâches de l'équipe chaque matin (règles automatiques)

> **En bref** : chaque matin, LocMate crée des tâches pour le responsable du bien (ou son remplaçant) selon cinq règles : prospect sans nouvelle, devis en attente du propriétaire, bail proche de sa fin, impayé, nouveau mandat. Rien n'est envoyé ni décidé sans un collaborateur.

## Ce qu'il faut savoir
**Déclencheur.** Chaque matin, selon les règles actives.

**Ce que LocMate fait.** Crée la tâche, l'attribue au bon responsable, lui donne une échéance et un lien vers l'élément concerné. Une tâche identique encore ouverte n'est pas recréée.

**Garde-fou.** La règle crée une tâche, jamais une action. Chaque règle se désactive.

## Chiffres, délais, cas
| Règle | Ce qu'elle crée | Pour qui |
|---|---|---|
| Prospect sans nouvelle depuis 14 jours | Tâche de relance | Collaborateur responsable |
| Incident en attente de validation | Tâche si le propriétaire n'a pas répondu sous 48 h | Responsable |
| Bail arrivant à échéance | Tâche 90 jours avant la fin du bail (« Préparer la fin du bail… ») | Responsable du bien |
| Impayé nécessitant une action | Tâche 10 jours après l'échéance, relance à valider | Comptable |
| Nouveau mandat à intégrer | Check-list d'intégration quand un mandat est signé | Responsable |

## Dans LocMate
Espace « Équipe » › Règles automatiques, « Dernières actions automatiques ». Offre Connecter (`advanced_workflows`), administrateur. Absent de l'édition MVP.
Fichiers : `workflows` dans `maquette/src/store/store.ts`, section « Règles automatiques (gestion) » de `maquette/src/screens/Pilotage.tsx`.
