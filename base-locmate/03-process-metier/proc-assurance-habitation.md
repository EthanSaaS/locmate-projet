---
id: PROC-ASSURANCE-HABITATION
titre: Suivre l'attestation d'assurance du locataire
rubrique: 03-process-metier
statut: acquis
mis_a_jour: 2026-11-27
liens: [AUTO-ALERTES-ASSURANCE, PROC-ENTREE-LOCATAIRE, PROC-VIE-DU-BAIL]
sources: [maquette/src/lib/leaseTasks.ts, maquette/src/data/reminders.ts, maquette/src/lib/templates.ts]
---

# Suivre l'attestation d'assurance du locataire

> **En bref** : le locataire doit être assuré pendant tout le bail. LocMate suit la date d'expiration de son attestation, la redemande 30 jours avant, puis relance le jour J et 15 jours après si rien n'arrive.

## Ce qu'il faut savoir
L'attestation est demandée à l'entrée (assurance habitation, ou multirisque pour un bureau).

La tâche « Attestation d'assurance à demander » apparaît un mois avant l'expiration. Elle reste visible jusqu'à 60 jours après l'expiration si elle n'est pas traitée.

Le message vient du modèle « Attestation d'assurance » : il demande de transmettre la nouvelle attestation depuis l'espace du locataire.

## Chiffres, délais, cas
| Moment | Message | Mode par défaut |
|---|---|---|
| J−30 | Demande de la nouvelle attestation | Automatique |
| Jour J | Rappel le jour de l'expiration | À valider |
| J+15 | Relance après expiration | À valider |

## Dans LocMate
Panneau « Attestations d'assurance » depuis « À faire aujourd'hui » ; Paramètres › Relances et automatisations (famille « Attestations d'assurance »).
Fichiers : `maquette/src/lib/leaseTasks.ts`, `maquette/src/data/reminders.ts`, `maquette/src/lib/templates.ts`.
