---
id: PROC-INCIDENT-ASSURANCE
titre: Un incident géré par l'assurance
rubrique: 03-process-metier
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-INCIDENTS]
sources: [maquette/src/lib/incidentFlow.ts, maquette/src/store/store.ts, maquette/src/screens/Interventions.tsx]
---

# Un incident géré par l'assurance

> **En bref** : quand l'assureur prend le sinistre en main, l'agence ne fait que suivre, en trois étapes : Signalé, Suivi assurance, Résolu. Le locataire indique dans son application quand c'est réglé, et l'incident se clôture.

## Ce qu'il faut savoir
On note qui est assuré (le titulaire), l'assureur et le numéro de sinistre. LocMate compte les jours depuis le début du suivi.

L'agence peut à tout moment demander des nouvelles au locataire, reprendre la gestion elle-même, ou clôturer manuellement avec les justificatifs.

À la clôture manuelle, l'agence peut enregistrer une dépense (à la charge du propriétaire, récupérable ou à la charge de l'agence).

Distinct du suivi : avec l'offre Connecter, l'agence peut aussi « Déclarer à l'assurance » ; LocMate crée un dossier sinistre et un lien sécurisé pour l'assureur.

## Dans LocMate
Fiche incident, choix « L'assurance gère : suivre seulement ».
Fichiers : `maquette/src/lib/incidentFlow.ts` (`FOLLOW_PHASES`), actions `followByInsurer`, `tenantResolvedFollow`, `closeFollow`, `declareInsurance` dans `maquette/src/store/store.ts`.
