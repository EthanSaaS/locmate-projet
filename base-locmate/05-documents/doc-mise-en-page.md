---
id: DOC-MISE-EN-PAGE
titre: Mise en page commune des documents LocMate
rubrique: 05-documents
statut: à trancher
mis_a_jour: 2026-11-27
liens: [DOC-PANORAMA, DOC-BAIL-GENERATION-ENVOI, MARQUE-DESIGN-PRO]
sources: [maquette/src/ui/LeasePrint.tsx, maquette/src/lib/financeDocs.ts, maquette/src/contracts/html.ts, maquette/src/contracts/docx.ts, memory/project-locmate.md]
---

# Mise en page commune des documents LocMate

> **En bref** : tous les documents sont des pages A4 avec l'en-tête de l'agence, une zone de paraphes, la pagination et la mention « Généré par LocMate ». On les ouvre en aperçu, on les imprime ou on les enregistre en PDF.

## Ce qu'il faut savoir
**En-tête** : logo de l'agence (à défaut, ses initiales), raison sociale, adresse, carte professionnelle ; à droite, le titre du document, sa référence et « Édité le … » (la quittance est datée du jour du paiement).

**Baux** : logo de l'agence seul, centré au-dessus du titre ; avec celui de la Chambre Immobilière Monégasque, les deux alignés au centre.

**Pied de page** : « Paraphes » en bas à gauche, « Page X / Y » en bas à droite ; titre du document et agence ; « Généré par LocMate ».

**Contrats** (bail, engagement, mandat) : police Georgia, en page imprimable et en Word (.docx) avec de vrais styles (Titre 1, Titre 2, Corps de texte) et un tableau de signatures qui ne se coupe pas.

**Documents financiers** (avis, quittance, décompte, appel de fonds) : présentation validée sur canvas ; montant principal en grand (bleu à régler, vert reçu, rouge dû), chiffres tabulaires, filets fins, blocs « Comment régler » et « Votre location ».

**Actions** : « Imprimer ou enregistrer en PDF » dans la page ; téléchargement du fichier (« Document téléchargé · ouvrez-le pour l'imprimer ou l'enregistrer en PDF »).

## Dans LocMate
- Styles communs, en-tête, mention LocMate, aperçu plein écran avec impression et téléchargement (`HtmlPrintPreview`) : `maquette/src/ui/LeasePrint.tsx`.
- Page des documents financiers (`page`, `DOC_CSS`) : `maquette/src/lib/financeDocs.ts`.
- Contrats : `maquette/src/contracts/html.ts`, `maquette/src/contracts/docx.ts`.

## À trancher
- Passer les contrats (bail CIM, engagement, mandat) en police LocMate (Plus Jakarta Sans) : proposé sur le canvas « Documents · police LocMate » le 17/11/2026 ; html.ts et docx.ts restent en Georgia en attendant la validation.
