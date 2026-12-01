---
id: DROIT-CONFORMITE-AMSF
titre: Contrôle de conformité (AMSF) au-delà de 10 000 € de loyer
rubrique: 01-droit-monaco
statut: acquis
mis_a_jour: 2026-11-27
liens: [DOC-BAIL-CIM-CONDITIONS-GENERALES, DOC-PIECES-DU-DOSSIER, PROC-PARCOURS-LOCATIF]
sources: [maquette/src/screens/ParcoursLocatif.tsx, maquette/src/contracts/cim-2025/source.txt, maquette/src/contracts/libre.ts, maquette/src/config/sectors.json, LocMate_Specification_Creation_Bien_Bail.docx]
---

# Contrôle de conformité (AMSF) au-delà de 10 000 € de loyer

> **En bref** : pour toute location dont le loyer mensuel hors charges dépasse 10 000 €, l'agence est obligée de faire un contrôle de conformité. Le bail CIM oblige le preneur à fournir les pièces du dossier AMSF.

## Ce qu'il faut savoir
L'**AMSF** est l'autorité monégasque de contrôle de la lutte contre le blanchiment. La **loi n° 1.362 modifiée** encadre ces obligations.

Le seuil : loyer mensuel hors charges de plus de 10 000 €. LocMate rappelle l'obligation en rouge à l'étape « Candidat locataire » du parcours locatif.

**Bail CIM, clause 13 « Conformité »** : le preneur s'engage à communiquer, sur simple demande du bailleur ou de son représentant, toutes les pièces nécessaires pour constituer le dossier AMSF, à sa création et à ses renouvellements, selon la loi n° 1.362 modifiée.

Les rappels de conformité sont paramétrables par l'agence. Tant que les critères précis ne sont pas confirmés, ils ne bloquent pas le bail.

## Chiffres, délais, cas
| Seuil | Obligation | Où |
|---|---|---|
| Loyer mensuel hors charges > 10 000 € | Contrôle de conformité par l'agence | Parcours locatif, étape 1 |

## Dans LocMate
- Rappel : « Pour toute location dépassant un loyer mensuel hors charges de 10 000 €, l'agence est obligée de faire un contrôle de conformité. » : `maquette/src/screens/ParcoursLocatif.tsx`.
- Référence légale de la clause 13, modifiable (« Référence légale AMSF », valeur « Loi 1.362 modifiée ») : `maquette/src/contracts/libre.ts`.
- Type de document « Pièces du dossier de conformité AMSF » dans le dossier du bien : `maquette/src/config/sectors.json`.
