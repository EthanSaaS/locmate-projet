---
id: PROC-CREATION-BAIL
titre: Préparer et faire signer le bail
rubrique: 03-process-metier
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-PARCOURS-LOCATIF, PROC-ENTREE-LOCATAIRE, PROC-VACANCE-SECTEUR-PROTEGE, DOC-BAIL-CIM-2025, DROIT-TROIS-REGIMES]
sources: [maquette/src/screens/BailFlow.tsx, maquette/src/domain/lease.ts, maquette/src/store/store.ts]
---

# Préparer et faire signer le bail

> **En bref** : LocMate prépare le bail à partir de la fiche du bien et des parties, calcule l'échéancier, initialise l'indexation et le dépôt, et crée les alertes. Un administrateur ou un gestionnaire l'envoie en signature ; sinon il reste « à contrôler ».

## Ce qu'il faut savoir
Garde-fou avant tout bail : le secteur doit être renseigné et avoir un modèle de bail, et la fiche du bien doit être prête. Sinon, aucun document n'est généré. Exception : un renouvellement ou une duplication reprend le contrat existant.

En loi n° 887 et loi n° 1.235, l'insertion de l'offre au Journal de Monaco doit être validée avant tout contrat.

LocMate propose des valeurs par défaut selon le régime et la nature du bien. Ce sont des suggestions modifiables, jamais des obligations.

Après l'envoi, le bail est « en signature ». Une fois signé, il est activé (voir PROC-ENTREE-LOCATAIRE).

Toute modification sensible d'un bail actif, en préavis ou en signature exige un motif. L'ancienne et la nouvelle valeur vont au journal, et la version du bail augmente.

## Chiffres, délais, cas
| Valeur suggérée | Secteur libre | Secteur protégé / loi 887 | Bureau / commercial |
|---|---|---|---|
| Durée | 36 mois | 72 mois | 36 mois |
| Reconduction | Tacite | Tacite | Tacite |
| Préavis | 3 mois | 3 mois | 3 mois |
| Dépôt de garantie | 3 mois (loyer + charges) | 3 mois | 3 mois |
| Indice | ICC | Indice Habitat (secteur protégé) ; ICC (loi 887) | Aucun |
| Plancher d'indexation | 3 % (habitation) | Aucun | Aucun |
| Première révision | Début + 12 mois | Début + 12 mois | Début + 12 mois |
| Taux d'enregistrement | 1 % (habitation) | Non renseigné | Non renseigné |

| Qui envoie | Résultat |
|---|---|
| Administrateur ou gestionnaire, régime clair | « Bail contrôlé, envoyé pour signature. » |
| Autre rôle, ou régime « autre » / « à confirmer » | « Bail enregistré, à contrôler. » |

Fin d'un bail paramétré : la veille de la date anniversaire (36 mois au 15/10/2026 → 14/10/2029).

## Dans LocMate
Écran « Nouveau bail » (BailFlow) et, en secteur libre, le modèle CIM (BailLibre) ; panneau « Ce que LocMate va générer ».
Fichiers : `maquette/src/screens/BailFlow.tsx`, `maquette/src/domain/lease.ts` (`suggestedTerms`), actions `createLease`, `validateLease`, `updateLeaseTerms` dans `maquette/src/store/store.ts`.
