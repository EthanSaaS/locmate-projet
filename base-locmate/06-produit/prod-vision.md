---
id: PROD-VISION
titre: LocMate prépare, l'agence valide
rubrique: 06-produit
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROD-OFFRES, PROD-MVP-PERIMETRE, PROD-CHOIX-TECHNIQUES, MARQUE-NOM-PROMESSE, STRAT-MARCHE-MONACO]
sources: [memory/project-locmate.md, memory/project-video-vision.md, LP LOCMATE/index.html, maquette/README.md, textes/LocMate_Specification_Creation_Bien_Bail.docx.txt]
---

# LocMate prépare, l'agence valide

> **En bref** : LocMate est un logiciel de gestion locative haut de gamme réservé aux agences immobilières de Monaco. Il prépare, calcule et signale ; l'agent vérifie et décide.

## Ce qu'il faut savoir
**Pour qui.** Les quelque 180 agences immobilières de Monaco. Le produit veut remplacer LOCKimmo et les fichiers Excel tenus à côté.

**La promesse.** « LocMate travaille à vos côtés comme un agent de gestion : il prépare, calcule et vous signale ce qui demande votre attention. Vous validez, et gardez votre temps pour vos clients et votre activité commerciale. » (landing page).

**Le principe de conception.** « Simple et beau pour l'utilisateur, complexe pour l'outil. » La complexité (régimes monégasques, comptabilité par lot, rapprochement) reste dans le moteur ; l'écran montre une action à la fois.

**Réalisable avant tout.** Le fondateur veut du « wow », mais seulement ce qui pourra être construit ensuite en production. Rien d'impossible n'est montré. Les envois externes non branchés sont marqués « Simulation ».

**Calculs déterministes.** Les montants (loyers, honoraires, reversements) sont calculés par des règles fixes et expliquées, jamais par une IA. Une correction se fait par contre-écriture et laisse une trace.

**Le dernier mot à l'humain.** LocMate propose une valeur par défaut (« Suggestion LocMate »), jamais une vérité imposée. Toute correction d'un montant ou d'une règle garde qui, quand, avant, après et pourquoi.

**La vision en trois temps** (film « vision ») :
| Temps | Ce que LocMate fait |
|---|---|
| Aujourd'hui | Centralise le parc, prépare avis, indexations et reversements, lit le relevé bancaire |
| Demain | Réunit agences, propriétaires et locataires (portails, applications) |
| Ensuite | « Automatiser tout ce qui peut l'être. Vous décidez. LocMate fait le reste. » |

## Dans LocMate
- Phase actuelle : une maquette interactive réaliste (`maquette/`), sans serveur, avec une agence fictive « Maison Albane ».
- Le personnage LocMate (le nuage) incarne ces actions dans l'interface : voir MARQUE-PERSONNAGE.
