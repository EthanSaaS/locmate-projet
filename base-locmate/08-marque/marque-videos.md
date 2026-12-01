---
id: MARQUE-VIDEOS
titre: Les vidéos LocMate
rubrique: 08-marque
statut: acquis
mis_a_jour: 2026-11-27
liens: [MARQUE-MOTION, MARQUE-VISUELS-PRODUIT, MARQUE-NOM-PROMESSE, PROD-EDITIONS-BUILD]
sources: [video/LISEZMOI.md, video/linkedin-vision/LISEZMOI.md, memory/project-video-vision.md, memory/project-video-make-moves.md, memory/feedback-motion-premium.md]
---

# Les vidéos LocMate

> **En bref** : quatre films, tous en français, tous fabriqués à partir de la vraie maquette ou de l'univers ciel de la landing.

## Ce qu'il faut savoir
**Méthode commune.** Les écrans sont la maquette qui tourne, pilotée par un script ; textes, caméra et curseur sont posés par-dessus ; rendu image par image.

**Droits.** Musique ou images du commerce : signaler le risque une fois, sans insister. Jamais de célébrités (risque d'endossement implicite).

## Chiffres, délais, cas
| Film | Format | Contenu | Dossier |
|---|---|---|---|
| Film de présentation v1 (15/10/2026) | 60 s, 1920 × 1080, sans son | Pour un associé ; fil rouge Le Port Lumière 4B, paiement partiel | `video/LocMate-film-v1.mp4` |
| Nuage LinkedIn (23/11/2026) | 4:5 | Présentation du nuage ; base du réglage « premium » | `video/linkedin-nuage/` |
| Reel « make moves » (21/11/2026) | 9:16, 4:5, 16:9 | Calqué sur Foundable : la gestion locative vole le temps des agents, LocMate le rend ; bascule « Et s'ils l'avaient ? » ; fin « Made for people who make moves » sur la landing | `video/instagram-make-moves/` |
| Film « vision » v1 (26/11/2026) | 48 s, 16:9 | Motion inspiré de Weespy ; gardé | `video/linkedin-vision/` |
| Film « vision » v2 (26-27/11/2026) | environ 54 s (version 2c) | Sur « Flashing Lights » (validé), ciel de la landing, trois temps Aujourd'hui / Demain / Ensuite | `video/linkedin-vision-v2/` |

Film « vision » v2, choix du fondateur :
- accroche : « Monaco. / 2 km². / L'un des marchés immobiliers les plus prestigieux au monde. » puis « Et pourtant, ses outils de gestion locative ne sont pas à la hauteur. » ;
- verbes : « Voir », « Préparer » (trois grands chiffres 15 / 111 / 12, un clic valide tout), « Piloter. » (« LocMate identifie. Et vous alerte. ») ;
- « Demain » : orbites autour du nuage (préférées aux trois téléphones) ;
- pas de carte 3D illuminée, pas de nuages qui traversent l'écran entre les mots ;
- fin : arrêt net, bouton dans la nuit, clic, le jour se lève.

## Dans LocMate
Film v1 : `maquette/src/video/Film.tsx`, page `maquette/video.html` (édition vidéo). Capture des écrans réels : `video/linkedin-vision-v2/tools/capture.mjs`. Artefacts « LocMate · Film vision » et « LocMate · Film vision 2 ».
