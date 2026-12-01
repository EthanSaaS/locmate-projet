---
id: MARQUE-MOTION
titre: Animer sobre et amorti, jamais cartoon
rubrique: 08-marque
statut: acquis
mis_a_jour: 2026-11-27
liens: [MARQUE-PERSONNAGE, MARQUE-VIDEOS, MARQUE-DESIGN-PRO]
sources: [memory/feedback-motion-premium.md, memory/project-video-vision.md, memory/project-locmate.md]
---

# Animer sobre et amorti, jamais cartoon

> **En bref** : le nuage est une mascotte, mais la marque parle à des directeurs d'agence à Monaco. Le mouvement doit être haut de gamme : sobre, rythmé, sans rebond.

## Ce qu'il faut savoir
**Le refus de départ** (23/11/2026, vidéo du nuage) : « rends la vidéo plus SaaS premium et moins jeux vidéo Smash Bros ».

**Le bon réglage est entre deux.** Trop lent a été jugé « trop mou ». Il faut : sobre mais rythmé, caméra toujours en mouvement, enchaînements courts, textes qui apparaissent mot par mot.

**À faire** :
- mouvements lents et amortis, sans rebond ni écrasement ;
- apparitions en fondu + flou, profondeur de champ ;
- un seul geste fort par moment ;
- expressions limitées : clignement, regard, sourire ;
- son réduit à une nappe et quelques notes (hors films sur musique) ;
- coupes de musique sur la mélodie, jamais au milieu d'une parole.

**À éviter** : « pop » élastique, onde de choc, éclats, sauts, étincelles, yeux ronds surpris, lettres qui rebondissent, bruitages « boing ».

**Dans le produit** : boutons qui deviennent une coche (« sans message »), compteurs qui défilent à l'arrivée, transitions de page douces. La révélation de fin de parcours locatif respecte le réglage « réduire les animations » du système (un bandeau et un point à la place).

## Chiffres, délais, cas
| Paramètre vidéo | Valeur |
|---|---|
| Rendu | Double définition, réduit à 1440 × 1800 (4:5) |
| Cadence | 60 images/s, débit élevé |
| Rejeté | 1080 × 1350 à 30 images/s (« moyenne ») |

## Dans LocMate
`maquette/src/ui/Motion.tsx` (DoneButton, SwipeRow) ; `ui/RadarReveal.tsx` (3 s, clic pour passer, bandeau si animations réduites). Vidéo du nuage : `video/linkedin-nuage/`.
