---
id: COMPTA-REVENUS-AGENCE
titre: Revenus de l'agence et barème par défaut
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-HONORAIRES-GESTION, COMPTA-TVA-DECLARATION, COMPTA-DEUX-COMPTABILITES]
sources: [maquette/src/screens/Agence.tsx, maquette/src/screens/AgencyIncome.tsx, maquette/src/lib/ledger.ts]
---

# Revenus de l'agence et barème par défaut

> **En bref** : l'agence gagne des honoraires de gestion, des honoraires de location, des forfaits de bail et du suivi de travaux. LocMate les calcule avec un barème réglable et en tire la TVA collectée de l'agence.

## Ce qu'il faut savoir
L'écran des revenus de l'agence donne une lecture de dirigeant : ce que l'agence gagne, ce qu'il lui reste, ce qu'elle doit faire ce mois-ci.

Quatre sources :
- **Gestion locative** : somme des honoraires de gestion de chaque mandat.
- **Location et frais de bail** : honoraires de location, rédaction, états des lieux.
- **Suivi de travaux** : un pourcentage des chantiers au-delà d'un seuil.
- Commissions de l'équipe et frais de l'agence, déduits pour la marge.

Tous ces honoraires portent 20 % de TVA, due par l'agence.

En comptabilité de l'agence : 70601 honoraires de location, 70602 gestion, 70603 boni sur désistement d'un candidat (montant selon le contrat), 708 pénalités de retard.

## Chiffres, délais, cas
| Paramètre du barème | Valeur par défaut |
|---|---|
| Honoraires de location | 10 % du loyer annuel hors charges, HT |
| Part payée par le locataire | 50 % des honoraires de location |
| Forfait rédaction du bail + état des lieux | 450 € HT par nouveau bail |
| Suivi de travaux | 3 % HT du montant des travaux |
| Seuil de facturation du suivi | 1 500 € |
| Commission du négociateur | 30 % des honoraires de location HT |
| Commission du gestionnaire technique | 10 % des honoraires de travaux |

## Dans LocMate
- Barème : `DEFAULT_SCALE` et `useAgencyRevenue` dans `maquette/src/screens/Agence.tsx` (réglable, stocké dans `agencyScale`).
- Finances › Fin de mois › « Honoraires de gestion » : `maquette/src/screens/AgencyIncome.tsx` (onglets « Gestion locative », « Location et frais de bail », « Suivi de travaux », « Collaborateurs », « Barème », « 12 mois »).
