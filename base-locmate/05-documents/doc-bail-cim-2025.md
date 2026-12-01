---
id: DOC-BAIL-CIM-2025
titre: Le bail du secteur libre, modèle CIM 2025 reproduit mot pour mot
rubrique: 05-documents
statut: acquis
mis_a_jour: 2026-11-27
liens: [DROIT-SECTEUR-LIBRE, DOC-BAIL-CIM-CLAUSES-FINANCIERES, DOC-BAIL-CIM-CONDITIONS-GENERALES, DOC-BAIL-CIM-PARAMETRES, DOC-BAIL-CONTROLES, DOC-BAIL-GENERATION-ENVOI]
sources: [maquette/src/contracts/cim-2025/template.json, maquette/src/contracts/cim-2025/source.txt, maquette/src/contracts/libre.ts, maquette/src/contracts/cim.test.ts, Contrat de bail /Secteur libre/BAIL-CIM-2025-definitif.pdf]
---

# Le bail du secteur libre, modèle CIM 2025 reproduit mot pour mot

> **En bref** : le bail d'habitation du secteur libre suit le modèle de la Chambre Immobilière Monégasque (CIM) 2025. Son texte est intouchable : LocMate ne remplace que les emplacements à remplir, et un test vérifie qu'aucun autre mot ne change.

## Ce qu'il faut savoir
La **Chambre Immobilière Monégasque (CIM)** est l'organisation professionnelle des agents immobiliers de Monaco ; elle publie le modèle « BAIL A LOYER ».

**Source** : le PDF `BAIL-CIM-2025-definitif.pdf` (pas de .docx fourni), transcrit mot pour mot dans `source.txt`.

**Fidélité** : un test compare le texte fixe du modèle LocMate au contrat d'origine, hors données, variantes et corrections autorisées. Seules cinq corrections de forme sont permises :
1. « LOI APPLICABLES » devient « LOI APPLICABLE » (titre de la clause 11) ;
2. parenthèse fermée dans la phrase du plancher d'indexation ;
3. année « 2025 » figée remplacée par la date de première indexation ;
4. « et ce,même » devient « et ce, même » (clause 10.1) ;
5. point isolé après « USAGE : » supprimé.

**Structure** : parties (bailleur, agence représentante, preneur(s)) ; désignation et destination (immeuble, appartement, cave, parking, usage exclusif d'habitation bourgeoise, état neuf ou bon) ; durée ; loyer et charges ; dépôt de garantie ; clause d'indexation ; conditions générales 1 à 13 ; « Fait en triple exemplaire, dont un pour l'enregistrement » ; signatures « lu et approuvé ».

**Variantes** : preneur unique ou plusieurs preneurs « conjointement et solidairement » responsables ; preneur société (sans date ni lieu de naissance ni nationalité, clause 2.10 « personne morale ») ; avec ou sans agence ; électroménager parfait ou bon état.

Le texte CIM n'imprime pas le représentant d'une société preneuse : le modèle est intouchable.

## Dans LocMate
- Modèle : `maquette/src/contracts/cim-2025/template.json` (id « CIM-2025 », version « 2025.1 », nom « Bail à loyer · habitation, secteur libre (modèle CIM 2025) »).
- Données, variables, contrôles : `maquette/src/contracts/libre.ts`.
- Tests (texte mot pour mot, variantes, montants, refus d'un document incomplet, .docx) : `maquette/src/contracts/cim.test.ts`, lancés par `npx tsx src/contracts/cim.test.ts`.
- Écran : parcours locatif, étape 3 « Bail » (`maquette/src/screens/BailLibre.tsx`).
