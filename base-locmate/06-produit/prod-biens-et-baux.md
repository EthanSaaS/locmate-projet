---
id: PROD-BIENS-ET-BAUX
titre: Biens, fiche du bien et parcours locatif
rubrique: 06-produit
statut: à trancher
mis_a_jour: 2026-11-27
liens: [PROD-CARTE-MODULES, PROC-PARCOURS-LOCATIF, PROC-MISE-SOUS-GESTION, DOC-BAIL-CIM-2025, DOC-MANDAT, DOC-ENGAGEMENT-LOCATION]
sources: [maquette/src/screens/Biens.tsx, maquette/src/screens/Bien.tsx, maquette/src/screens/NewProperty.tsx, maquette/src/screens/ParcoursLocatif.tsx, maquette/src/ui/Shell.tsx, textes/LocMate_Specification_Creation_Bien_Bail.docx.txt, memory/project-locmate.md]
---

# Biens, fiche du bien et parcours locatif

> **En bref** : un bien existe sans bail. On le crée avec son mandat, on complète sa fiche, puis on le loue par le parcours locatif (candidat, engagement, bail, avant l'entrée).

## Ce qu'il faut savoir
Cette fiche décrit les écrans. Le détail des étapes métier est dans 03-process-metier et 05-documents.

**Bien et bail sont séparés.** Un bien peut avoir plusieurs baux successifs. Les objets bien, bail, parties, échéancier, indexation, dépôt, documents, alertes et audit restent séparés dans les données.

**La liste Biens** filtre par statut (Tous les biens, Loués, Disponibles, En signature, Départs annoncés, En travaux) et par quartier. Elle signale « Fiche à compléter », « Secteur à compléter » et les brouillons.

**La fiche du bien** a six onglets : Vue d'ensemble, Fiche du bien, Documents, Incidents, Échanges, Historique (Incidents et Échanges selon l'offre). La fiche indique son taux de complétude et si le bien est « prêt à être loué ».

**Nouveau bien sous gestion** : quatre informations (type, secteur, adresse et immeuble, propriétaires) plus le mandat, importé ou créé. Un brouillon se reprend plus tard.

**Parcours locatif** (`/parcours-locatif`) : 1 Candidat, 2 Engagement, 3 Bail, 4 Avant l'entrée. On ne passe pas une étape incomplète, mais on peut toujours quitter (« Revenir plus tard ») et reprendre au même endroit, depuis la carte ou la fiche du bien.

**Le modèle CIM 2025** sert au secteur libre ; les autres régimes utilisent un contrat provisoire. Le texte juridique du modèle est intouchable.

## Dans LocMate
- Écrans : `maquette/src/screens/Biens.tsx`, `Bien.tsx`, `NewProperty.tsx`, `ParcoursLocatif.tsx`, `BailLibre.tsx` ; fiche : `ui/PropertySheet.tsx`, `domain/sheet.ts`.
- « + Nouveau › Parcours locatif » et la palette « Parcours locatif » ouvrent le parcours sans lot (écran « Choix du lot »).
- Droit `lease_generation` (offre Automatiser, rôles admin et gestionnaire).

## À trancher
- Séparer mandat, engagement et bail en trois documents distincts (en gardant la chaîne mandat valide → engagement signé et payé → bail) : proposition sur canvas du 19/11/2026, en attente.
- Bail sans engagement (renouvellement, locataire déjà en place) : comment l'ouvrir.
- « Créer un bail » depuis la fiche du bien ouvre encore le bail seul, pas le parcours.
