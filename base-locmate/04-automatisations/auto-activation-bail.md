---
id: AUTO-ACTIVATION-BAIL
titre: Tout mettre en place quand le bail est signé
rubrique: 04-automatisations
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-ENTREE-LOCATAIRE, PROC-CREATION-BAIL, AUTO-ALERTES-BAIL]
sources: [maquette/src/store/store.ts, maquette/src/screens/BailFlow.tsx]
---

# Tout mettre en place quand le bail est signé

> **En bref** : dès la création du bail, LocMate calcule l'échéancier, l'indexation, le dépôt et les alertes. À la signature, il active tout : le lot passe « Loué », l'échéancier est validé, le dépôt initial est à appeler, l'ancien bail est clôturé.

## Ce qu'il faut savoir
**Déclencheur.** La création du bail, puis sa signature (« Clôturer le parcours » ou signature électronique).

**Ce que LocMate fait.**
- À la création : bail « en signature » (ou « à contrôler »), document rangé, locataire créé ou repris, échéance d'assurance posée.
- À la signature : bail « actif », version 1 ; échéancier passé de « prévision » à « validé » ; ligne « Dépôt de garantie initial » à appeler ; lot « Loué » ; bail remplacé clôturé la veille du nouveau.
- Un bail à date différée laisse le bien sur son bail en cours jusqu'à l'activation.

**Garde-fou.** Pas de bail sans secteur renseigné, modèle disponible et fiche prête. Un rôle autre qu'administrateur ou gestionnaire produit un bail « à contrôler ». Après activation, toute modification sensible exige un motif et incrémente la version.

## Dans LocMate
Parcours locatif, Nouveau bail, fiche du bien (« Règles du bail »).
Fichiers : actions `createLease`, `validateLease`, `signLease`, `updateLeaseTerms` dans `maquette/src/store/store.ts`.
