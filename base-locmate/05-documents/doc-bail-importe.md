---
id: DOC-BAIL-IMPORTE
titre: Partir d'un bail existant, LocMate le lit et remplit la fiche
rubrique: 05-documents
statut: acquis
mis_a_jour: 2026-11-27
liens: [DOC-MANDAT, PROC-MISE-SOUS-GESTION, PROD-REPRISE-DONNEES]
sources: [maquette/src/screens/NewProperty.tsx, bail-demo.pdf, LocMate_Specification_Creation_Bien_Bail.docx]
---

# Partir d'un bail existant, LocMate le lit et remplit la fiche

> **En bref** : pour un bien déjà loué, l'agent dépose le bail en cours ; LocMate y lit le bien, le bailleur et les conditions, et préremplit la fiche du bien puis le futur bail. La lecture est simulée en démonstration.

## Ce qu'il faut savoir
Dans « Nouveau bien », deux choix : « À partir du bail » (« Le plus rapide » : « Déposez le bail en cours : LocMate lit le bien, le bailleur et les conditions, et remplit la fiche. ») ou « Saisie manuelle ».

Ce qui est lu : adresse et immeuble, porte, étage, pièces, surface, propriétaire, locataire, début et durée, loyer, charges, dépôt. Puis, pour compléter la fiche : lot de copropriété, composition, cave, parking, état, meublé ou non, conditions financières (loyer annuel, charges, périodicité, paiement, dépôt et son destinataire, indice, trimestre, année, valeur, première indexation).

La spécification prévoit aussi, au moment du bail : importer un bail existant ou générer un bail depuis un modèle LocMate. On ne préremplit que les clauses structurées connues ; les clauses particulières restent visibles et modifiables.

## Chiffres, délais, cas
Le PDF de démonstration `bail-demo.pdf` est un « document de démonstration (données fictives) » sans aucune clause réelle : il sert à montrer l'import (Le Méridien des Oliviers, lot 5C, secteur libre ; loyer 2 950 €, charges 220 €, dépôt 8 850 €).

## Dans LocMate
- Mode « À partir du bail » et bail de démonstration lu (`FROM_LEASE`, `FROM_LEASE_SHEET`) : `maquette/src/screens/NewProperty.tsx`.
