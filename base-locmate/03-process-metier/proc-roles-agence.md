---
id: PROC-ROLES-AGENCE
titre: Les trois rôles de l'agence et leurs droits
rubrique: 03-process-metier
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-EQUIPE-PORTEFEUILLES, PROD-OFFRES, AUTO-PRINCIPES]
sources: [maquette/src/data/team.ts, maquette/src/lib/access.ts]
---

# Les trois rôles de l'agence et leurs droits

> **En bref** : chaque utilisateur a un rôle : administrateur, gestionnaire ou comptable. Ce qu'il peut faire dépend de son rôle et de l'offre souscrite par l'agence.

## Ce qu'il faut savoir
Administrateur (associé) : voit et fait tout : biens, finances, messages, équipe, abonnement.

Gestionnaire : biens, baux, interventions et échanges. N'a pas accès à l'onglet Finances.

Comptable : encaissements, relevés, reversements et comptabilité. Consulte les biens sans les modifier.

L'accès à une fonction combine deux contrôles : l'offre de l'agence (Centraliser, Automatiser, Connecter) et le rôle. En production, ces règles doivent aussi s'appliquer côté serveur.

## Chiffres, délais, cas
| Droit | Administrateur | Gestionnaire | Comptable |
|---|---|---|---|
| Biens, baux, interventions | Oui | Oui | Lecture |
| Messages propriétaires et locataires | Oui | Oui | Non |
| Finances (encaissements, reversements, comptabilité) | Oui | Non | Oui |
| Équipe, abonnement et paramètres | Oui | Non | Non |

| Fonction | Rôles autorisés |
|---|---|
| Génération assistée des baux | Administrateur, gestionnaire |
| Envoyer un bail en signature | Administrateur, gestionnaire (sinon « à contrôler ») |
| Appliquer une indexation | Administrateur, comptable (le gestionnaire voit la tâche sans les montants) |
| Notifications, rappels et relances automatisées (réglages) | Administrateur |
| Portefeuilles, tâches et responsabilités ; workflows | Administrateur |
| Import de relevés et rapprochement | Administrateur, comptable |

## Dans LocMate
Paramètres › Équipe (inviter, changer de rôle, retirer).
Fichiers : `maquette/src/data/team.ts` (`ROLES`, `PERM_LABELS`), `maquette/src/lib/access.ts` (`FEATURES`, `check`).
