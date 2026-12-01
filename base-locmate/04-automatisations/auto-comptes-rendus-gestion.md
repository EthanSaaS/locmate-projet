---
id: AUTO-COMPTES-RENDUS-GESTION
titre: Préparer les relevés de gestion des propriétaires
rubrique: 04-automatisations
statut: acquis
mis_a_jour: 2026-11-27
liens: [AUTO-MOTEUR-RELEVE, COMPTA-RELEVES-PROPRIETAIRES]
sources: [maquette/src/store/store.ts, maquette/src/screens/Moteur.tsx, mémoire project-locmate (2026-11-25)]
---

# Préparer les relevés de gestion des propriétaires

> **En bref** : LocMate produit les comptes-rendus de gestion des propriétaires, prêts à relire et envoyer. Cette automatisation est désactivée par défaut.

## Ce qu'il faut savoir
**Déclencheur.** Le 5 du mois suivant le trimestre.

**Ce que LocMate fait.** Prépare le relevé de chaque propriétaire : loyers, honoraires, charges et travaux, bien par bien. Le rythme se choisit par mandat : mensuel ou trimestriel, avec un récapitulatif annuel. Le relevé trimestriel est établi à la fin du trimestre : toujours le dernier trimestre terminé, trois mois complets.

**Garde-fou.** Mode À valider : l'agence relit, puis clique « Envoyer au propriétaire » ou « Envoyer le relevé du trimestre ».

## Dans LocMate
Finances › Relevés propriétaires ; automatisation « Comptes-rendus de gestion » (À valider, désactivée par défaut).
Fichiers : `maquette/src/screens/Moteur.tsx`, `maquette/src/lib/annual.ts` (`closedQuarter`), `initialAutomations` dans `maquette/src/store/store.ts`.
