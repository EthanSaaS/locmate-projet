---
id: PROC-PARCOURS-LOCATIF
titre: Le parcours locatif en 4 étapes
rubrique: 03-process-metier
statut: à trancher
mis_a_jour: 2026-11-27
liens: [PROC-CREATION-BAIL, PROC-ENTREE-LOCATAIRE, DOC-ENGAGEMENT-LOCATION, DOC-BAIL-CIM-2025]
sources: [maquette/src/domain/parcours.ts, maquette/src/screens/ParcoursLocatif.tsx, mémoire project-locmate (2026-11-01, 2026-11-03, 2026-11-19)]
---

# Le parcours locatif en 4 étapes

> **En bref** : louer un bien suit quatre étapes : 1 Candidat locataire, 2 Engagement de location, 3 Bail, 4 Avant l'entrée dans le bien. On peut toujours quitter et reprendre au même endroit ; seules les étapes 2 et 3 ont des conditions pour avancer.

## Ce qu'il faut savoir
Le parcours se lance depuis le panneau du lot sur la Carte (« Lancer » / « Reprendre ») ou depuis la fiche du bien. Depuis « + Nouveau › Bail », il s'ouvre sur le choix du lot.

L'état est enregistré par bien à chaque modification. « Revenir plus tard » ramène à la Carte.

**1 · Candidat locataire.** Dossier par candidat, dans LocMate. Pièces proposées : fiche de renseignement du locataire, pièces d'identité, justificatif de domicile, plus des « pièces en plus » au nom libre. Toutes facultatives. La pièce d'identité lue pour remplir la fiche est cochée d'office.

**2 · Engagement de location.** On saisit la date de signature de l'engagement, la date limite de signature du bail et le montant à verser. Puis l'engagement est envoyé, signé et payé.

**3 · Bail.** Le bail est préparé sans ressaisie (le candidat devient le preneur). Voir PROC-CREATION-BAIL.

**4 · Avant l'entrée dans le bien.** Assurance, contrat SMEG, enregistrement du bail, état des lieux, remise des clés. Rien n'est bloquant.

« Clôturer le parcours » active le bail : le lot passe « Loué ».

## Chiffres, délais, cas
| Étape | Ce qu'il faut pour passer |
|---|---|
| 1 Candidat | Rien de bloquant |
| 2 Engagement (rédaction) | Date de signature de l'engagement locatif + date limite de signature du bail |
| 2 Engagement (envoyé) | Engagement signé + montant payé |
| 3 Bail | Bail envoyé |
| 4 Avant l'entrée | Rien de bloquant |
| Loyer > 10 000 € hors charges | Rappel en rouge : « l'agence est obligée de faire un contrôle de conformité » |

## Dans LocMate
Écran « Parcours locatif » (`/parcours-locatif?lot=`). Mandat expiré : écran « Le mandat est expiré », pas de nouveau parcours.
Fichiers : `maquette/src/domain/parcours.ts` (`STEPS`, `BASE_PIECES`, `entreeItems`, `stepNeeds`), `maquette/src/screens/ParcoursLocatif.tsx`.

## À trancher
- Séparer mandat, engagement et bail en trois documents distincts, en gardant la chaîne mandat valide → engagement signé et payé → bail (proposition du 19/11/2026, rien dans la maquette avant validation).
- Bail sans engagement (renouvellement, locataire en place) : quel chemin ?
- « Créer un bail » depuis la fiche du bien ouvre encore le bail seul, hors parcours : à garder ou non.
