---
id: PROD-HEBERGEMENT
titre: Ce qui est en ligne sur locmate.app
rubrique: 06-produit
statut: à trancher
mis_a_jour: 2026-11-27
liens: [PROD-RESERVATION-DEMO, PROD-CHOIX-TECHNIQUES, MARQUE-LANDING-PAGE, STRAT-OUTIL-PROSPECTION]
sources: [memory/reference-vps-hostinger.md, memory/project-reservation-demo.md, LP LOCMATE/README.md]
---

# Ce qui est en ligne sur locmate.app

> **En bref** : la landing page, l'outil de prospection et la réservation de démos tournent sur un serveur loué chez Hostinger, sous le domaine https://locmate.app. Le produit lui-même n'est pas encore en ligne.

## Ce qu'il faut savoir
**Le serveur.** Un VPS (serveur virtuel loué) Hostinger sous Ubuntu, adresse IP `2.25.9.43`. Accès par clé uniquement ; les accès ne figurent pas dans cette base.

**Le domaine** `locmate.app` (et `www`) est en https depuis le 23/11/2026. C'est l'adresse à donner, plutôt que l'IP.

**Pourquoi tout passe par locmate.app.** Les pare-feu d'entreprise (Fortinet chez le fondateur) bloquent l'adresse provisoire `sslip.io`. Les inscriptions et réservations de la landing partent donc vers locmate.app, qui les relaie à l'outil.

**Référencement** ouvert le 24/11/2026 sur locmate.app. Restent volontairement non indexés : l'accès par IP, `/outil/`, `/demo/`.

**Règle de déploiement** : coder en local, valider dans l'artefact, pousser sur GitHub (dépôt privé de la LP), puis déployer.

## Chiffres, délais, cas
| Adresse | Ce que c'est | Public |
|---|---|---|
| https://locmate.app | Landing page (inscriptions, réservation intégrée) | Oui |
| https://locmate.app/demo/ | Page publique de réservation (`?c=` agence prospectée, `?rdv=` gérer son rendez-vous) | Oui |
| https://locmate.app/outil/ | Outil de prospection (comptes ethan et maxime) | Non, connexion |
| https://locmate.app/outil/demos/ | Espace interne des démos | Non, connexion |

Sécurité en place : SSH par clé seulement, fail2ban, mises à jour automatiques, pare-feu, HSTS, limites de débit, blocage après échecs de connexion, sauvegarde quotidienne gardée 14 jours.

Non fait : double authentification, copie des sauvegardes hors du serveur.

## Dans LocMate
Code de l'outil : `prospection-locmate/` (Node, port local 4600). Landing : `LP LOCMATE/index.html`.

## À trancher
- Adresse plus propre pour l'outil (`outil.locmate.app`) : demande un enregistrement DNS chez OVH, géré par les développeurs.
