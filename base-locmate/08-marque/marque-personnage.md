---
id: MARQUE-PERSONNAGE
titre: Le personnage LocMate, un nuage qui agit
rubrique: 08-marque
statut: acquis
mis_a_jour: 2026-11-27
liens: [MARQUE-EXPRESSIONS, MARQUE-LOGO, MARQUE-TON-EDITORIAL, MARQUE-MOTION, PROD-CARTE-MONACO]
sources: [memory/feedback-personnage-locmate.md, Kit développeurs LocMate/LISEZ-MOI.md, Kit développeurs LocMate/code/Mate.tsx, maquette/src/ui/kit.tsx]
---

# Le personnage LocMate, un nuage qui agit

> **En bref** : un nuage blanc à deux yeux, nommé « LocMate ». Il apparaît là où le logiciel lit, calcule, prépare ou a terminé quelque chose. Il donne l'impression d'un agent, sans en être un.

## Ce qu'il faut savoir
**La consigne du fondateur** (23/11/2026) : « on doit montrer que LocMate agit comme un agent IA sans vraiment en être un et sans le surcharger non plus ».

**Il porte les vraies actions.** Le nuage met en avant ce que la maquette fait réellement à cet endroit, avec ses libellés métier : avis d'échéance à envoyer, indexations à appliquer, appels de fonds à valider, obligations légales, reversements prêts.

**Il remplace, il n'ajoute pas.** Sur la Carte, le bloc tenu par LocMate remplace « À faire » ; un clic sur le nuage le replie.

**Où il apparaît** : Carte, Finances, Biens, fiche du bien, Nouveau bien, Parcours locatif, notifications, installation. Le fondateur a refusé de le limiter à un seul par écran.

**Il parle à la première personne** dans l'installation (nuage + phrase, sans bulle) : « Je lis, je range, je recoupe. »

## Chiffres, délais, cas
Règles d'usage :
1. Le nom est « LocMate », jamais « Mate ».
2. Seuls les yeux changent. Le nuage n'est jamais recoloré, déformé ni retourné.
3. Il apparaît quand LocMate lit, calcule, prépare ou a terminé, pas en décoration.
4. Pas de mot « IA », pas de bulle de discussion.
5. Largeur minimale 36 px.
6. Pas de nuage sur le choix « À partir du bail » (nouveau bien). Il reste sur la fiche du bien.

## Dans LocMate
- Composant `Mate` (`maquette/src/ui/kit.tsx` ; version sans dépendance dans `Kit développeurs LocMate/code/Mate.tsx`).
- Une seule image (`nuage/mate-base.png`, 1032 × 620) et des yeux en SVG posés par-dessus. Expressions : voir MARQUE-EXPRESSIONS.
