---
id: MARQUE-LOGO
titre: Le logo est le nuage LocMate suivi du nom
rubrique: 08-marque
statut: acquis
mis_a_jour: 2026-11-27
liens: [MARQUE-PERSONNAGE, MARQUE-COULEURS-TYPO, MARQUE-SIGNATURE-DOCUMENTS]
sources: [Kit développeurs LocMate/LISEZ-MOI.md, Kit développeurs LocMate/code/Logo.tsx, maquette/src/ui/kit.tsx, memory/project-locmate.md]
---

# Le logo est le nuage LocMate suivi du nom

> **En bref** : depuis le 23/11/2026, le logo est le nuage LocMate (expression neutre) suivi du nom « LocMate » et d'un point bleu.

## Ce qu'il faut savoir
**Historique.**
| Date | Logo |
|---|---|
| Avant le 15/10/2026 | Lame + maison en verre (abandonné) |
| 15/10/2026 | Maison en ruban bleu, pied replié en loupe, point central ; « Loc » navy + « Mate » en dégradé |
| 23/11/2026 | Le nuage LocMate devient le logo (favicon, documents, application) |

**Le nom.** Plus Jakarta Sans 800, interlettrage −0,03 em, couleur `#0a1430`.

**Le point.** Un rond de 0,27 em, `#0b3fd0`, après le nom. Sur fond clair uniquement.

**Sur fond sombre.** « Loc » en blanc, « Mate » en dégradé `#5b9bff → #9fd0ff`, sans point.

## Chiffres, délais, cas
| Emplacement | Nuage | Nom | Écart |
|---|---|---|---|
| En-tête de l'application | 36 px | 17 px | 8 px |
| Écran de connexion | 118 px | 52 px | 16 px |

Favicon : 172 × 172. Largeur minimale du nuage : 36 px (en dessous, les yeux ne se lisent plus).

## Dans LocMate
- Composants `Logo` (`Kit développeurs LocMate/code/Logo.tsx`), `Mate`, `Symbol`, `Wordmark` (`maquette/src/ui/kit.tsx`).
- Images : `Kit développeurs LocMate/logo/` (`locmate-logo-encre.png`, `locmate-logo-blanc.png`, `favicon-locmate-cloud.png`) ; favicon de la maquette `public/brand/locmate-cloud.png`.
