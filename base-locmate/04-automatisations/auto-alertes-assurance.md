---
id: AUTO-ALERTES-ASSURANCE
titre: Redemander l'attestation d'assurance avant son expiration
rubrique: 04-automatisations
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-ASSURANCE-HABITATION, AUTO-ALERTES-BAIL]
sources: [maquette/src/store/store.ts, maquette/src/data/reminders.ts, maquette/src/lib/leaseTasks.ts]
---

# Redemander l'attestation d'assurance avant son expiration

> **En bref** : LocMate surveille les attestations d'assurance et les pièces manquantes. Il demande la nouvelle attestation 30 jours avant l'expiration ; les relances suivantes sont à valider.

## Ce qu'il faut savoir
**Déclencheur.** Contrôle chaque lundi ; tâche affichée un mois avant l'expiration de l'attestation du locataire.

**Ce que LocMate fait.** Crée la tâche « Attestation d'assurance à demander ». Envoie la demande avec le modèle « Attestation d'assurance » (mode Automatique à J−30).

**Garde-fou.** Le rappel du jour J et la relance à J+15 sont à valider par défaut. La tâche n'est plus affichée au-delà de 60 jours après l'expiration.

## Chiffres, délais, cas
| Moment | Message | Mode |
|---|---|---|
| J−30 | Demande de la nouvelle attestation | Automatique |
| Jour J | Rappel le jour de l'expiration | À valider |
| J+15 | Relance après expiration | À valider |

## Dans LocMate
« À faire aujourd'hui » (panneau « Attestations d'assurance ») ; Paramètres › Relances et automatisations ; automatisation « Alertes assurance & documents ».
Fichiers : `maquette/src/data/reminders.ts`, `maquette/src/lib/leaseTasks.ts`, `maquette/src/store/store.ts`.
