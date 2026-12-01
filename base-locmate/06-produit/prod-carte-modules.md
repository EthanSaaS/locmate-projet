---
id: PROD-CARTE-MODULES
titre: La carte des modules et des écrans
rubrique: 06-produit
statut: à trancher
mis_a_jour: 2026-11-27
liens: [PROD-CARTE-MONACO, PROD-FINANCES, PROD-BIENS-ET-BAUX, PROD-MESSAGES-INCIDENTS, PROD-EQUIPE-PLANNING, PROD-GROWTH, PROD-DROITS-OFFRE-ROLE]
sources: [maquette/src/App.tsx, maquette/src/ui/Shell.tsx, maquette/src/screens/Settings.tsx, memory/project-locmate.md]
---

# La carte des modules et des écrans

> **En bref** : six espaces en haut de l'écran (Carte, Planning, Finances, Messages, Growth, Équipe), un bouton « + Nouveau », une recherche (⌘K), et des écrans plein écran pour les parcours longs.

## Ce qu'il faut savoir
**La barre du haut** affiche seulement les espaces que l'offre et le rôle ouvrent. Raccourcis clavier : `1` Carte, `2` Finances, `3` Messages.

**« + Nouveau »** propose : Bien, Parcours locatif (« Candidat → entrée »), Intervention, Prospect propriétaire, Encaissement.

**« Argent » s'appelle « Finances »** partout depuis le 21/10/2026 (l'adresse reste `/argent`).

**Supprimés le 21/10/2026, pour toutes les offres** : « Relocation » (candidats) et « Baux monégasques » (écran Conformité). Leurs adresses renvoient à la carte. Restent : la génération de bail et la couche « À louer » de la carte.

Le `README.md` de la maquette décrit encore l'ancienne navigation (Carte · Argent · Activité, calque Relocation) : il est périmé sur ce point.

## Chiffres, délais, cas
| Espace | Adresse | Contenu | Offre |
|---|---|---|---|
| Carte | `/` | Monaco en 3D, panneau « Aujourd'hui », biens, immeubles | Centraliser |
| Planning | `/planning` | Rendez-vous, interventions, tâches ; vues Semaine, Équipe, Liste | Centraliser (vue Équipe : Connecter) |
| Finances | `/argent` | Accueil, Opérations, Loyers, Propriétaires, Fin de mois | Centraliser, rôles admin et comptable |
| Messages | `/messages` | Locataires, propriétaires, relances | Automatiser |
| Growth | `/growth` | Prospection de mandats de gestion | Hors offre |
| Équipe | `/equipe` | Portefeuilles, tâches, boîte commune, biens attribués, règles | Connecter |
| Biens | `/biens`, `/biens/:id` | Liste et fiche du bien | Centraliser |
| Immeuble | `/immeubles/:id` | Façade étage par étage, parties communes | Centraliser |
| Propriétaires, Locataires | `/proprietaires`, `/locataires` | Fiches des personnes | Centraliser |
| Paramètres | `/parametres` | Agence, calendrier du mois, équipe, relances et automatisations, fiche du bien, modèle de bail, données, offres | — |

Écrans plein écran : `/nouveau-bien`, `/parcours-locatif`, `/bail`, `/installation`, `/reprise`, `/import`, `/visite/:id`, `/edl/:id`, `/mobile`, `/demo-mobile`, `/espace/:id`, `/app-locataire`.

Espaces sans connexion, par lien : `/intervention/:token` (artisan), `/assurance/:token` (assureur), `/comptable/:token` (cabinet).

## Dans LocMate
Routes : `maquette/src/App.tsx`. Barre et menus : `MODES` et menu « Nouveau » dans `maquette/src/ui/Shell.tsx`.

## À trancher
- « Support LocMate » et « back office » : dessinés sur le canvas, à ne pas construire tant que le fondateur n'a pas décidé.
