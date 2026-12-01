---
id: PROC-ENTREE-LOCATAIRE
titre: L'entrée du locataire et l'activation du bail
rubrique: 03-process-metier
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-PARCOURS-LOCATIF, PROC-ETAT-DES-LIEUX, AUTO-ACTIVATION-BAIL, PROC-ASSURANCE-HABITATION]
sources: [maquette/src/domain/parcours.ts, maquette/src/store/store.ts, maquette/src/screens/ParcoursLocatif.tsx]
---

# L'entrée du locataire et l'activation du bail

> **En bref** : avant la remise des clés, l'agence rassemble cinq points (assurance, SMEG, enregistrement, état des lieux, clés). La signature du bail l'active : le lot passe « Loué », l'échéancier est validé et le dépôt de garantie est à appeler.

## Ce qu'il faut savoir
L'étape « Avant l'entrée dans le bien » n'a aucun point bloquant. Chaque point, sauf les clés, peut recevoir son document. Les documents sont versés au dossier à la clôture.

L'état des lieux d'entrée se fait sur téléphone (voir PROC-ETAT-DES-LIEUX).

À la signature, le bail passe « actif ». Si ce bail en remplace un autre, l'ancien est clôturé la veille du début du nouveau ; son historique est conservé.

Une date d'expiration de l'attestation d'assurance est posée sur le locataire (par défaut, début du bail + 12 mois si rien n'est saisi). Elle déclenchera la demande de renouvellement.

## Chiffres, délais, cas
| Point | Document attendu |
|---|---|
| Assurance habitation (multirisque si bureau) | Attestation d'assurance |
| Contrat SMEG | Contrat SMEG |
| Enregistrement du bail | Bail enregistré |
| État des lieux | État des lieux |
| Remise des clés | (aucun) |

## Dans LocMate
Étape 4 du « Parcours locatif », bouton « Clôturer le parcours ».
Fichiers : `maquette/src/domain/parcours.ts` (`entreeItems`), action `signLease` dans `maquette/src/store/store.ts`.
