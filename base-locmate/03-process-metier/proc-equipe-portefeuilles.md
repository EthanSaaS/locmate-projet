---
id: PROC-EQUIPE-PORTEFEUILLES
titre: Répartir le travail - responsables, remplaçants, passation
rubrique: 03-process-metier
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-ROLES-AGENCE, AUTO-TACHES-EQUIPE, PROC-PLANNING]
sources: [maquette/src/screens/Pilotage.tsx, maquette/src/store/store.ts, maquette/src/lib/planning.ts]
---

# Répartir le travail : responsables, remplaçants, passation

> **En bref** : chaque bien, chaque tâche et chaque demande a un responsable. Un immeuble a un gestionnaire principal et un remplaçant ; pendant une absence, le remplaçant prend le relais. Attribuer un portefeuille donne une responsabilité, pas un droit d'accès.

## Ce qu'il faut savoir
L'espace Équipe est pensé pour 2 à 5 collaborateurs.

Le responsable d'un logement est celui fixé pour ce logement, sinon le gestionnaire de l'immeuble.

On déclare une absence avec son remplaçant. Le Planning affiche alors le remplaçant sur les rendez-vous concernés.

Passation : on transfère le portefeuille d'un collaborateur à un autre (immeubles, logements, et au choix ses tâches et ses incidents).

La boîte de réception commune agrège ce qui existe déjà, sans copie. Chaque élément peut être attribué et suivi (« à traiter », « en cours », « terminé »).

## Dans LocMate
Espace « Équipe » : Mon espace de travail, Boîte de réception commune, Vue d'ensemble responsable, Portefeuilles, Règles automatiques. Offre Connecter (`team_management`), administrateur. Absent de l'édition MVP.
Fichiers : `maquette/src/screens/Pilotage.tsx`, actions `setLotManager`, `setBuildingManager`, `setBuildingBackup`, `addAbsence`, `transferPortfolio`, `assignTicket` dans `maquette/src/store/store.ts`.
