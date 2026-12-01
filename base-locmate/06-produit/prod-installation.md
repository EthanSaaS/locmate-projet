---
id: PROD-INSTALLATION
titre: L'installation de l'agence en 7 étapes
rubrique: 06-produit
statut: à trancher
mis_a_jour: 2026-11-27
liens: [PROD-REPRISE-DONNEES, PROD-SOUSCRIPTION, MARQUE-PERSONNAGE, MARQUE-TON-EDITORIAL]
sources: [maquette/src/screens/Installation.tsx, maquette/src/domain/install.ts, memory/project-onboarding-installation.md]
---

# L'installation de l'agence en 7 étapes

> **En bref** : juste après la connexion, LocMate guide l'agence en 7 étapes, une par écran : agence, portefeuille, lecture des fichiers, vérification, finances. Environ 20 minutes, en une ou plusieurs fois.

## Ce qu'il faut savoir
**LocMate parle à la première personne.** Le nuage et une phrase, sans bulle : « Vous m'envoyez vos fichiers et vos baux comme ils sont. Je les lis et je les range. »

**On peut s'arrêter à tout moment.** « Je garde tout, et vous reprenez là où vous en étiez. » « Reprendre plus tard » ouvre LocMate ; ce qui reste à faire apparaît dans « À faire » sur la Carte.

**Un seul verrou.** Tant que les soldes de départ ne sont pas validés, les reversements restent fermés. Tout le reste est ouvert.

**Rien n'entre sans être vu.** LocMate lit, range, recoupe, puis pose seulement les questions utiles (une par écran).

## Chiffres, délais, cas
| N° | Étape | Ce qui se passe |
|---|---|---|
| 1 | Bienvenue | « Environ 20 minutes, en une ou plusieurs fois » |
| 2 | Votre agence | Dépôt de l'extrait RCI : raison sociale, adresse, numéros lus. Logo de l'agence (+ logo de la Chambre Immobilière Monégasque, facultatif) |
| 3 | Votre portefeuille | Trois façons, cumulables : tableaux ou export de l'ancien logiciel ; baux en PDF ; saisie manuelle (quatre informations par bien) |
| 4 | Lecture et rangement | « Je lis, je range, je recoupe. » Puis 5 questions : colonnes douteuses (« RIB », « Hono. % »), doublons probables, bail sans bien |
| 5 | Vérification | « Voici votre portefeuille. » Corriger les biens à compléter |
| 6 | Vos finances | Date de bascule (une fin de mois), habitudes de gestion, calendrier du mois, soldes de départ contrôlés à l'euro près contre le relevé du compte mandant |
| 7 | Votre espace | « Bienvenue chez vous ! » et ce qui reste à faire |

Pour la démonstration : barre « Démonstration » avec « Remplir cet écran » et « Passer l'installation ».

## Dans LocMate
- `maquette/src/screens/Installation.tsx`, état dans `maquette/src/domain/install.ts` (gardé dans le navigateur, clé `locmate-installation`) ; `financeLocked` ferme les reversements.
- Depuis le 23/11/2026, remplace l'ancienne « Reprise » (encore accessible par `/reprise`, plus liée). Menu du compte › « Installation de l'agence ».
- Édition MVP : gardée ; l'écran de départ propose « L'installation de l'agence » ou « LocMate directement ».

## À trancher
- Sortis du parcours, sans décision sur leur place : banque, garantie financière, assurance RC, équipe, portails, relances.
