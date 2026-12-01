---
id: COMPTA-REPARTITION-IMMEUBLE
titre: Répartir une facture d'immeuble entre les lots
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-FACTURES-FOURNISSEURS, COMPTA-COMPTE-DU-LOT]
sources: [maquette/src/lib/allocation.ts, maquette/src/lib/compta.test.ts]
---

# Répartir une facture d'immeuble entre les lots

> **En bref** : une facture commune à l'immeuble se répartit entre les lots gérés, par tantièmes, par surface ou en parts égales. La somme des parts tombe juste au centime.

## Ce qu'il faut savoir
Les **tantièmes** sont la quote-part de chaque lot dans la copropriété. Ils viennent de la fiche du bien.

S'ils manquent, LocMate les estime d'après la surface et **le signale** : à compléter.

Chaque part devient une dépense sur le compte de son lot. L'arrondi se fait au centime ; le dernier lot absorbe l'écart pour que la somme soit exacte.

## Chiffres, délais, cas
| Facture | Méthode | Lots | Parts |
|---|---|---|---|
| 1 000 € | Tantièmes | 100 / 200 / 300 | 166,67 € / 333,33 € / 500 € |
| 100 € | Parts égales | 3 lots | 33,33 € / 33,33 € / 33,34 € |
| 90 € | Surface | 30 m² / 60 m² | 30 € / 60 € |
| — | Tantièmes absents, lot de 64 m² | — | poids 64, marqué « estimé » |

## Dans LocMate
- Import d'une facture, choix « Un bien » ou « Tout l'immeuble » : `InvoiceImport` dans `maquette/src/screens/ComptaHub.tsx`.
- Calcul : `allocate`, `weightOf`, `SPLIT_LABEL` dans `maquette/src/lib/allocation.ts`.
- Tests « Répartition d'une facture d'immeuble » : `maquette/src/lib/compta.test.ts`.
