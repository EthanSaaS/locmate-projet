---
id: PROD-OFFRE-CENTRALISER
titre: Offre Centraliser — « Arrêtez de chercher. »
rubrique: 06-produit
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROD-OFFRES, PROD-OFFRE-AUTOMATISER, PROD-CARTE-MONACO, PROD-FINANCES]
sources: [maquette/src/lib/access.ts]
---

# Offre Centraliser — « Arrêtez de chercher. »

> **En bref** : l'offre d'entrée. Tous les biens, loyers, documents et comptes au même endroit, avec la comptabilité locative et le rapprochement bancaire.

## Ce qu'il faut savoir
**Accroche** : « Fini les fichiers éparpillés et les heures à retrouver une information. »

**Ce que l'agence n'a plus à faire** : chercher un bail ou une facture dans plusieurs dossiers ; multiplier les tableaux Excel pour suivre les loyers ; perdre du temps à rapprocher les paiements et les biens.

**Ce qu'elle obtient** :
- carte interactive du patrimoine à Monaco, navigation immeuble › étage › logement ;
- fiches des biens, des propriétaires et des locataires ;
- loyers et charges, comptabilité locative ;
- import des relevés bancaires et rapprochement ;
- documents, quittances et factures ; import des baux existants ;
- informations et échéances des baux, alertes essentielles ;
- interface web agence sur ordinateur et mobile.

**Non inclus** : génération des baux, portails clients, messagerie, gestion avancée des incidents.

**Bénéfice** : « Moins de recherches, moins de ressaisies, une gestion plus sereine. »

## Dans LocMate
Droits ouverts (`plan: 'centraliser'` dans `maquette/src/lib/access.ts`) : `property_management`, `accounting`, `bank_reconciliation`. L'ancien accueil par offre (Onboarding, plus affiché depuis l'Installation) compte 5 étapes : agence, comptabilité, relances, vos biens, votre carte.
