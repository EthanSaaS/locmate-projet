---
id: PROD-EDITIONS-BUILD
titre: Une maquette, quatre éditions
rubrique: 06-produit
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROD-MVP-PERIMETRE, PROD-DEMO-EN-DIRECT, PROD-CHOIX-TECHNIQUES, MARQUE-VIDEOS]
sources: [maquette/package.json, maquette/vite.config.ts, maquette/src/main.tsx, maquette/src/lib/edition.ts, memory/project-demo-mvp.md, memory/feedback-personnage-locmate.md, video/LISEZMOI.md]
---

# Une maquette, quatre éditions

> **En bref** : le même code produit la version complète, la version MVP pour les démos, la version publiée en artefact et la version pilotée par les films.

## Ce qu'il faut savoir
Un « build » est la fabrication de la version prête à ouvrir dans un navigateur. Une « édition » est une variante du build, choisie par un réglage au moment de la fabrication.

Un « artefact » est une page publiée sur claude.ai, partageable par lien.

## Chiffres, délais, cas
| Édition | Commande / réglage | Dossier produit | Usage |
|---|---|---|---|
| Complète | `npm run build` | `maquette/dist` | Tout le produit, toutes les offres |
| MVP | `npm run build:mvp` (`VITE_EDITION=mvp`) | `maquette/dist-mvp` | Démos en direct ; artefact « LocMate · Démo MVP » |
| Artefact | `VITE_ARTIFACT=1` | `dist-artifact/page.html` publié comme index.html | Artefact « LocMate » ; navigation en mémoire, pas de téléchargement du modèle Excel |
| Vidéo | `VIDEO_BUILD=1` + `?video=1&route=…` | `dist-video` (page `video.html`) | La maquette pilotée par un film, image par image |

Règles utiles :
- « Modifier la maquette » veut dire, pour le fondateur, que l'artefact « LocMate » est à jour : reconstruire et republier après chaque changement.
- L'artefact « LocMate » est public : publier seulement avec son accord explicite.
- `npm run build:mvp` efface `dist-mvp/page.html` : le recréer avant de publier.
- Le bundle contient des caractères U+FFFD (bibliothèque docx) : les remplacer par leur échappement avant publication.

## Dans LocMate
`maquette/package.json` (scripts), `maquette/vite.config.ts`, `maquette/src/main.tsx` (HashRouter en complet, MemoryRouter en artefact et vidéo), `maquette/src/lib/edition.ts`.
