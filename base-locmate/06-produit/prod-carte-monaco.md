---
id: PROD-CARTE-MONACO
titre: L'accueil est la carte de Monaco
rubrique: 06-produit
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROD-CARTE-MODULES, MARQUE-HISTORIQUE-DIRECTIONS, MARQUE-PERSONNAGE, AUTO-ALERTES-BAIL]
sources: [maquette/src/screens/MapHome.tsx, maquette/src/screens/Immeuble.tsx, memory/feedback-design-kycflow.md, memory/feedback-refonte-lumineux.md, memory/project-locmate.md, LocMate · directions visuelles.html]
---

# L'accueil est la carte de Monaco

> **En bref** : on ouvre LocMate sur Monaco en 3D. Le parc est rangé comme la ville : quartier, immeuble, étage, logement. À gauche, le panneau « Aujourd'hui » dit ce qu'il y a à faire.

## Ce qu'il faut savoir
**Concept « Monaco vivant »** (validé en octobre 2026) : la carte sert d'accueil, les immeubles sont des blocs de verre bleu, le clic zoome sur un immeuble, puis ses étages, puis un appartement.

**Vraie 3D.** Depuis le 15/10/2026, la carte est une vraie 3D de Monaco (MapLibre et données OpenStreetMap). La carte illustrée « Riviera » est abandonnée.

**Les calques** colorent immeubles et étages : Tout, Incidents, Retards, À louer, Échéances (et Prospects si Growth est ouvert).

**Le panneau « Aujourd'hui »** suit la variante A (choisie le 29/10/2026 parmi les directions A, B, C et 1, 2, 3) :
1. résumé « N rendez-vous et N choses à faire » ;
2. le compte mandant en tête (relevé, solde, % encaissés) ;
3. « Maintenant » : les rendez-vous du jour, un clic centre la carte ;
4. « À faire » en groupes repliables : incidents à faire avancer, loyers en retard, obligations légales, baux et échéances. Les déclarations de vacance restent épinglées.

**LocMate tient « À faire ».** Le bloc est porté par le nuage, qui remplace le titre (pas de doublon) ; un clic sur le nuage le replie.

**Écran protégé.** La carte 3D et ses calques ne se restylent pas : ils reviennent aux développeurs.

**L'immeuble** (`/immeubles/:id`) : façade 2D étage par étage, logements colorés selon ce qui demande de l'attention, parties communes à part.

## Dans LocMate
- `maquette/src/screens/MapHome.tsx` (calques `LAYERS`), `maquette/src/ui/Map3D.tsx`, `maquette/src/screens/Immeuble.tsx`.
- Fin du parcours locatif : `ui/RadarReveal.tsx`, une animation de 3 secondes posée sur la carte.
- Édition MVP : pas de bloc « Maintenant » ni de « N rendez-vous » (Planning retiré).
