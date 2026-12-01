---
id: PROC-MISSIONS-TERRAIN
titre: Les missions sur le terrain (première visite, visite commerciale, constat)
rubrique: 03-process-metier
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-MISE-SOUS-GESTION, PROC-ETAT-DES-LIEUX, PROC-INCIDENTS]
sources: [maquette/src/screens/Visite.tsx, maquette/src/store/store.ts, mémoire project-locmate (v24, 2026-10-21)]
---

# Les missions sur le terrain (première visite, visite commerciale, constat)

> **En bref** : sur le téléphone, l'agent choisit une mission : état des lieux, inspection d'incident, première visite ou visite commerciale. La première visite crée directement la fiche du bien.

## Ce qu'il faut savoir
La visite se fait debout, en quatre étapes courtes. Tout est enregistré au fil de l'eau (brouillon). Une connexion est nécessaire : pas de mode hors ligne.

Première visite : à la fin, LocMate crée le bien (immeuble existant ou nouveau, propriétaire sans doublon). Le lot démarre au statut « en préparation ».

Chaque information porte sa fiabilité : confirmée par le propriétaire, proposée par l'agence, ou à valider. La fiche de visite liste aussi les points forts et les documents à obtenir.

Visite commerciale : le retour du candidat tient en une page et s'ajoute à l'historique du bien.

Inspection d'incident : le constat sur place (gravité, urgence, photos) s'enregistre dans l'incident. Si le problème est réglé sur place, l'incident passe « Résolu » ; sinon il passe « pris en charge ».

La dictée utilise la reconnaissance vocale du navigateur ; la remise en forme du texte est une suggestion, jamais appliquée sans l'agent.

## Dans LocMate
Écran mobile « Nouvelle mission » (`/visite/nouvelle`), `/visite/:id`. Offre Automatiser (`visit`), rôles administrateur et gestionnaire. Absent de l'édition MVP.
Fichiers : `maquette/src/screens/Visite.tsx`, action `createPropertyFromVisit` et `recordInspection` dans `maquette/src/store/store.ts`.
