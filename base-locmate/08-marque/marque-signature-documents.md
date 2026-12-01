---
id: MARQUE-SIGNATURE-DOCUMENTS
titre: La marque sur les e-mails et les documents
rubrique: 08-marque
statut: acquis
mis_a_jour: 2026-11-27
liens: [MARQUE-LOGO, PROD-INSTALLATION, DOC-AVIS-ECHEANCE]
sources: [Signature mail/signatures-locmate.html, maquette/src/data/brand.ts, maquette/src/screens/Settings.tsx]
---

# La marque sur les e-mails et les documents

> **En bref** : les e-mails des fondateurs portent une signature LocMate unique. Sur les documents des agences, c'est le logo de l'agence qui domine ; LocMate signe discrètement en bas.

## Ce qu'il faut savoir
**Signature e-mail.** Nom, « Co-fondateur, LocMate », adresse en `@locmate.app`, lien `locmate.app`, logo de signature. Une page permet de « Copier la signature » et explique où la coller (Mail sur Mac, Gmail, Outlook).

**Documents de l'agence** (baux, avis, quittances, relevés) :
- le logo de l'agence en haut à gauche de chaque PDF, et au-dessus de « Bail à loyer » dans les baux ;
- le logo de la Chambre Immobilière Monégasque, si l'agence le fournit, sur les baux seulement ;
- « Généré par LocMate », avec le logo LocMate, en bas au centre.

**La maquette ne reproduit aucun logo officiel** : celui de la Chambre est importé par l'agence.

## Chiffres, délais, cas
Format demandé pour le logo d'une agence : PNG ou SVG, fond transparent, 600 px de large minimum, format horizontal (1:1 à 4:1), 1 Mo maximum.

## Dans LocMate
- Paramètres › Agence › « Logos des documents » (`maquette/src/screens/Settings.tsx`) ; installation, étape « Votre agence ».
- Règles : `LOGO_SPEC` dans `maquette/src/data/brand.ts`.
- Signatures : `Signature mail/signatures-locmate.html`, `logo-signature-locmate.png`.
