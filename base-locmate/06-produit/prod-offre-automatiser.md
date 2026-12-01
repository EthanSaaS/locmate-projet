---
id: PROD-OFFRE-AUTOMATISER
titre: Offre Automatiser — « Arrêtez de répéter. »
rubrique: 06-produit
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROD-OFFRES, PROD-OFFRE-CENTRALISER, PROD-OFFRE-CONNECTER, PROD-PORTAIL-LOCATAIRE, PROD-PORTAIL-PROPRIETAIRE, PROD-APPS-MOBILES]
sources: [maquette/src/lib/access.ts, memory/project-locmate.md]
---

# Offre Automatiser — « Arrêtez de répéter. »

> **En bref** : l'offre recommandée. Tout Centraliser, plus les baux préparés à partir des données, les portails et applications clients, les incidents, la messagerie et les relances.

## Ce qu'il faut savoir
**Accroche** : « Moins d'appels, moins de relances, moins de tâches répétitives. »

**Ce que l'agence n'a plus à faire** : ressaisir les mêmes informations pour un bail ; recevoir des appels pour connaître l'avancement d'une demande ; envoyer à la main les mêmes documents ; chercher un échange dans WhatsApp ou Outlook.

**Ce qu'elle obtient en plus de Centraliser** :
- génération assistée des baux monégasques, modèles configurés, prévisualisation et export ;
- portails web locataire et propriétaire ; application mobile (interfaces agence, locataire, propriétaire) ;
- messagerie privée, envoi de documents ;
- états des lieux d'entrée et de sortie sur téléphone (comparaison, signatures, PDF) ;
- déclaration d'incidents avec photos et suivi ;
- notifications, rappels et relances automatisées.

**Bénéfice** : « Une agence plus réactive, des clients mieux informés et du temps récupéré chaque semaine. »

Le 20/10/2026, la maquette a été recentrée sur cette offre pour la présentation aux développeurs (offre par défaut).

## Dans LocMate
Droits `plan: 'automatiser'` (`maquette/src/lib/access.ts`) : `lease_generation`, `tenant_portal`, `owner_portal`, `incident_management`, `messaging`, `standard_automations`, `mobile_agency`, `mobile_clients`, `visit`. Ancien accueil par offre : 7 étapes (ajoute « Portails clients » et « Incidents et messages »).
