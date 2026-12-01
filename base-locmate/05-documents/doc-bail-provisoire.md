---
id: DOC-BAIL-PROVISOIRE
titre: Contrat provisoire pour le secteur protégé, la loi n° 887 et les bureaux
rubrique: 05-documents
statut: acquis
mis_a_jour: 2026-11-27
liens: [DOC-BAIL-CIM-2025, DROIT-1235-BAIL-ET-DECLARATION, DROIT-LOI-887, DOC-MOTEUR-MODELES]
sources: [maquette/src/contracts/provisoire.ts, maquette/src/screens/BailLibre.tsx, LocMate_Specification_Creation_Bien_Bail.docx]
---

# Contrat provisoire pour le secteur protégé, la loi n° 887 et les bureaux

> **En bref** : faute de modèle validé, les baux 1.235, 887 et bureaux utilisent dans le parcours locatif un contrat provisoire marqué « modèle à confirmer ». Il reprend les mêmes données que le bail CIM et se remplace par le modèle de l'agence sans toucher à l'écran.

## Ce qu'il faut savoir
Le secteur libre (habitation) garde le modèle CIM 2025. Le contrat provisoire ne concerne que trois cas. Hors parcours locatif, ces baux restent bloqués faute de modèle validé.

Le contrat reprend la rédaction du prototype « Parcours locatif ». Tous ses textes sont regroupés au même endroit (`TEXTES`).

**Contenu** : titre (« BAIL A LOYER » ou « BAIL A USAGE DE BUREAU ») ; bailleurs (plusieurs possibles) et agence représentante ; preneurs (personne ou société « Dont le siège est ») ; désignation (immeuble, appartement ou local, cave, parking) ; durée et conditions financières (durée, reconduction tacite d'un an sauf bureau, loyer annuel et mensuel, paiement d'avance, charges, dépôt, indexation, modèle) ; options (électroménager, clause 2.1) ; clauses personnalisées ; signatures « lu et approuvé ».

Un champ vide s'affiche « à compléter ».

## Chiffres, délais, cas
| Cas | Mention « Modèle » imprimée |
|---|---|
| Secteur protégé | Bail d'habitation, secteur protégé · Loi n° 1.235 · modèle à confirmer |
| Secteur libéralisé | Bail d'habitation, secteur libéralisé · Loi n° 887 · modèle à confirmer |
| Bureau | Bail à usage de bureau · Modèle CIM « 5 ans » |

## Dans LocMate
- Texte et rendu : `provisionalDoc` et `TEXTES` dans `maquette/src/contracts/provisoire.ts` (identifiant `PROVISOIRE-protege`, `PROVISOIRE-loi887`, `PROVISOIRE-bureau`).
- Même aperçu, impression et Word que le bail CIM : `maquette/src/screens/BailLibre.tsx`.
