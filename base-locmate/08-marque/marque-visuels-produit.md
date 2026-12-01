---
id: MARQUE-VISUELS-PRODUIT
titre: Montrer le produit = capturer la vraie maquette
rubrique: 08-marque
statut: acquis
mis_a_jour: 2026-11-27
liens: [MARQUE-VIDEOS, MARQUE-DESIGN-PRO, PROD-EDITIONS-BUILD]
sources: [memory/feedback-filmer-la-maquette.md, memory/feedback-illustrer-canvas.md, memory/project-onboarding-installation.md]
---

# Montrer le produit = capturer la vraie maquette

> **En bref** : toute image du produit (vidéo, canvas, présentation) vient de la maquette qui tourne. On n'invente jamais un écran et on ne recycle pas d'anciennes captures.

## Ce qu'il faut savoir
**Pourquoi.** La maquette est la source vivante du produit. Les anciennes captures de la landing étaient figées et périmées (libellés et chiffres différents). De vraies interactions filmées sont plus percutantes.

**Refus du 19/11/2026.** Une planche dessinée « à la main » (sidebar, tableaux, styles inventés) : « tu n'as pas repris du tout la maquette et tu t'es mis à carrément inventer un logiciel ».

**Ce qui est permis** : la capture réelle, ou le vrai écran modifié (mêmes composants, mêmes classes, mêmes données de démo). Seul un schéma de principe peut être dessiné.

**Les textes posés par-dessus** reprennent les chiffres réellement affichés.

## Chiffres, délais, cas
Méthode qui marche :
| Étape | Détail |
|---|---|
| Servir | `maquette/dist` (vite preview), navigateur sans tête |
| Entrer | « Se connecter », puis « Passer l'installation » (`[data-testid="install-skip"]`) |
| Naviguer | par l'adresse (`location.hash`), sans recharger (l'état n'est pas gardé) |
| Nettoyer | masquer les messages éphémères et le bouton « Démo » |
| Capturer | 1440 × 900 pour les planches ; 1600 × 1000 à 30 images/s pour les séquences |

## Dans LocMate
Outils : `video/linkedin-vision-v2/tools/capture.mjs` et `capture-plan.mjs`.
