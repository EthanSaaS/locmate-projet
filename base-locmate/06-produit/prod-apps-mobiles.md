---
id: PROD-APPS-MOBILES
titre: Les applications mobiles et les missions terrain
rubrique: 06-produit
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROD-OFFRE-AUTOMATISER, PROD-PORTAIL-LOCATAIRE, PROD-PORTAIL-PROPRIETAIRE, PROC-ETAT-DES-LIEUX]
sources: [maquette/src/screens/AgencyMobile.tsx, maquette/src/screens/MobileDemo.tsx, maquette/src/screens/Visite.tsx, maquette/src/screens/EtatDesLieux.tsx, memory/feedback-refonte-lumineux.md, memory/project-locmate.md]
---

# Les applications mobiles et les missions terrain

> **En bref** : une application pour l'agence (« L'agence dans la poche. »), une pour les locataires, une pour les propriétaires. Chaque rôle ne reçoit que les notifications qui le concernent. Offre Automatiser.

## Ce qu'il faut savoir
**App agence.** Barre : Accueil, Carte, Incidents, Visites, Messages, Argent ; le compte s'ouvre par l'avatar. L'onglet Visites ne doit jamais disparaître.

**Choix validés le 27/10/2026** : le planning sur la première page (rendez-vous heure par heure et actions), sous le compte mandant et les raccourcis Facture / Incidents / Visite ; gestes « glisser pour agir » ; incidents classés À traiter / En cours / Terminés ; les 5 dernières factures dans Finances.

**Missions terrain** (onglet Visites) : État des lieux, Inspection d'incident, Première visite, Visite commerciale. Un élément d'état des lieux non contrôlé n'est jamais « bon » ; la sortie reprend l'entrée signée sans l'écraser ; signature au doigt. Une connexion est nécessaire (pas de mode hors ligne).

**Notifications** : bannières comme les notifications natives, en haut de l'écran, avec le logo et le nom LocMate et une petite icône de type.

**Préférences mobiles** (toutes les apps) : rester épuré, une action à la fois, PDF joints visibles ; vues d'équipe en phrases simples (« En visite jusqu'à 12 h 15 »), jamais en barres abstraites.

**Statut** : « Version mobile de démonstration · iOS et Android à venir ».

## Dans LocMate
- App agence : `maquette/src/screens/AgencyMobile.tsx` (`/mobile`), incidents `MobileIncidents.tsx`.
- Démonstration des trois apps et de leurs notifications : `maquette/src/screens/MobileDemo.tsx` (`/demo-mobile`), « Trois applications, les bonnes notifications. »
- Missions : `Visite.tsx` (`/visite/:id`), `EtatDesLieux.tsx` (`/edl/:id`).
- Écrans protégés (`lm-keep`) : toute modification passe d'abord par le canvas. Absents de l'édition MVP.
