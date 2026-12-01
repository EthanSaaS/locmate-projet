---
id: DOC-PIECES-DU-DOSSIER
titre: Les pièces rangées dans le dossier du candidat, du bail et du bien
rubrique: 05-documents
statut: acquis
mis_a_jour: 2026-11-27
liens: [DOC-PANORAMA, DROIT-CONFORMITE-AMSF, PROC-PARCOURS-LOCATIF, PROD-BIENS-ET-BAUX]
sources: [maquette/src/domain/parcours.ts, maquette/src/config/sectors.json, maquette/src/ui/LeasePrint.tsx, LocMate_Specification_Creation_Bien_Bail.docx]
---

# Les pièces rangées dans le dossier du candidat, du bail et du bien

> **En bref** : LocMate range trois familles de pièces : celles du candidat (identité, domicile), celles de l'entrée dans le logement (assurance, SMEG, bail enregistré, état des lieux) et les documents permanents du bien. Aucune n'est bloquante dans le parcours.

## Ce qu'il faut savoir
**Dossier du candidat** (étape 1 du parcours locatif) : un onglet par candidat, avec le nombre de pièces reçues. Pièces proposées : « Fiche de renseignement du locataire », « Pièces d'identité », « Justificatif de domicile », plus des « pièces en plus » nommées librement par l'agence. Toutes facultatives ; la pièce d'identité lue pour remplir la fiche est cochée d'office.

**Avant l'entrée dans le bien** (étape 4) : chaque point peut recevoir son document, rien n'est bloquant.

**Documents du bien** : documents permanents, typés et rattachés au bien, qui survivent aux changements de locataire.

**Annexes du bail** (contrat générique) : état des lieux d'entrée, attestation d'assurance, copie de la pièce d'identité, justificatifs d'éligibilité hors secteur libre.

## Chiffres, délais, cas
| Étape 4 · point | Document attendu |
|---|---|
| Assurance habitation (« Assurance multirisque » pour un bureau) | Attestation d'assurance |
| Contrat SMEG (électricité et gaz) | Contrat SMEG |
| Enregistrement du bail | Bail enregistré |
| État des lieux | État des lieux |
| Remise des clés | Nombre de clés et de badges, description |

| Types de documents du bien |
|---|
| Plan ; Photos ; Règlement de copropriété ; Anciens baux ; États des lieux (entrée et sortie) ; Attestation d'assurance du locataire (si loué) ; Factures d'entretien annuelles (chaudière, climatisation, ramonage, volets) ; Pièces du dossier de conformité AMSF |

## Dans LocMate
- Pièces du candidat et points de l'étape 4 : `BASE_PIECES` et `entreeItems` dans `maquette/src/domain/parcours.ts`.
- Types de documents du bien (modifiables) : `docTypes` dans `maquette/src/config/sectors.json`.
