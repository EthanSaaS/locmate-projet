---
id: PROD-FINANCES
titre: Finances, l'espace de l'argent du mandant
rubrique: 06-produit
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROD-CARTE-MODULES, COMPTA-FONDS-DE-TIERS, COMPTA-RAPPROCHEMENT, COMPTA-REVERSEMENTS, MARQUE-HISTORIQUE-DIRECTIONS]
sources: [maquette/src/screens/Argent.tsx, maquette/src/screens/FinanceHome.tsx, maquette/src/screens/Operations.tsx, memory/project-locmate.md]
---

# Finances, l'espace de l'argent du mandant

> **En bref** : Finances réunit en cinq onglets tout ce qui touche à l'argent géré pour les propriétaires. L'utilisateur est l'agent gestionnaire, pas un comptable.

## Ce qu'il faut savoir
Cette fiche décrit l'écran. Les règles comptables sont dans la rubrique 02-comptabilite.

**L'accueil reste « façon Revolut »** (exigé le 23/10/2026) : grand solde du compte mandant, raccourcis ronds, courbe, cartes de synthèse. Il ne se modifie pas sans accord.

**« Ce qui demande votre attention »** organise le travail : Prêt à valider, À décider, À compléter, En attente d'un tiers. Rien ne bloque.

**Opérations est un registre** : on y consulte et on rapproche. On agit depuis l'accueil, chaque carte mène à « Voir dans Opérations ».

**Aucun virement n'est exécuté.** Les reversements sont préparés, approuvés, transmis à la banque par l'agence, puis confirmés par le relevé.

**Pas d'interface pour le cabinet comptable** dans l'espace agence : seulement des « Documents pour le comptable » à exporter.

## Chiffres, délais, cas
| Onglet | Sous-onglets |
|---|---|
| Accueil | Tableau de bord, attention, carte du mois, « Cette semaine » |
| Opérations | Opérations, Factures, Par bien, Relevés et règles |
| Loyers | Loyers du mois, Retards et relances, Appels de fonds, Dépôts de garantie, Régularisation des charges |
| Propriétaires | Reversements, Relevés de gestion (Mois / Trimestre / Année) |
| Fin de mois | Contrôles, honoraires, TVA, rapprochement, documents |

## Dans LocMate
- `maquette/src/screens/Argent.tsx` (onglets, adresses `?vue=&sous=&voir=`, `financeNav` traduit les anciennes adresses), `FinanceHome.tsx`, `Operations.tsx`, `ComptaHub.tsx`.
- Réservé aux rôles administrateur et comptable.
