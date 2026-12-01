---
id: PROD-OFFRE-CONNECTER
titre: Offre Connecter — « Arrêtez de courir après tout le monde. »
rubrique: 06-produit
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROD-OFFRES, PROD-OFFRE-AUTOMATISER, PROD-PORTAIL-ARTISAN, PROD-PORTAILS-ASSUREUR-COMPTABLE, PROD-EQUIPE-PLANNING]
sources: [maquette/src/lib/access.ts]
---

# Offre Connecter — « Arrêtez de courir après tout le monde. »

> **En bref** : tout Automatiser, plus les espaces des partenaires (artisans, assureurs, comptables), la validation des devis par les propriétaires et l'organisation de l'équipe.

## Ce qu'il faut savoir
**Accroche** : « Ne passez plus vos journées à courir après les devis et les interventions. »

**Ce que l'agence n'a plus à faire** : relancer un artisan pour son devis ; multiplier les appels pour fixer une date ; transférer les mêmes pièces au propriétaire, à l'assureur et au comptable ; chercher qui doit encore valider un dossier.

**Ce qu'elle obtient en plus d'Automatiser** :
- portail artisan par lien sécurisé : demandes autorisées, devis, dates, comptes rendus et factures ;
- validation des devis par les propriétaires, historique des décisions ;
- dossiers sinistres et partage sécurisé pour les assurances ;
- partage de documents et exports pour les comptables ;
- portefeuilles et dossiers attribués aux collaborateurs, suivi des tâches ;
- tableau de bord de coordination des interventions.

**Bénéfice** : « Moins de coordination manuelle, des interventions mieux suivies et une équipe qui garde le contrôle. »

## Dans LocMate
Droits `plan: 'connecter'` (`maquette/src/lib/access.ts`) : `artisan_portal`, `quote_approval`, `insurance_claims`, `accountant_portal`, `team_management`, `advanced_workflows`, `coordination_dashboard`. Ancien accueil par offre : 9 étapes (ajoute « Artisans et partenaires » et « Votre équipe »).
