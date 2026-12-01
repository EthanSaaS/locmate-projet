---
id: MARQUE-FOND-CIEL
titre: Le fond ciel, l'ADN de la landing dans le produit
rubrique: 08-marque
statut: acquis
mis_a_jour: 2026-11-27
liens: [MARQUE-COULEURS-TYPO, MARQUE-LANDING-PAGE, MARQUE-HISTORIQUE-DIRECTIONS]
sources: [Kit développeurs LocMate/LISEZ-MOI.md, Kit développeurs LocMate/code/ciel.css, maquette/src/index.css, memory/project-locmate.md]
---

# Le fond ciel, l'ADN de la landing dans le produit

> **En bref** : en haut de chaque page, un ciel bleu qui s'éclaircit en descendant, avec trois nuages immobiles. Il relie le produit à la landing page.

## Ce qu'il faut savoir
**Choix du 18/11/2026** : version D « Mix », parmi A Brume, B Ciel, C Signature, D Mix (E Bandeau refusé). Dégradé allongé à 1 500 px.

**Le ciel part avec la page** : il défile avec le contenu, puis le fond reste `#f1f6fe`.

**Variante connexion** : plus soutenue, plein écran.

**Ce qui reste propre à la landing** : le rouge Monaco et les nuages animés.

Dans les films, on préfère aussi ce ciel de la landing (jour, crépuscule, nuit) à une carte 3D de Monaco illuminée.

## Chiffres, délais, cas
| Hauteur | Couleur |
|---|---|
| 0 px | `#6aa6f4` |
| 160 px | `#8fbcf6` |
| 420 px | `#b4d2fa` |
| 760 px | `#d6e7fd` |
| 1 150 px | `#e6effd` |
| 1 500 px et au-delà | `#f1f6fe` |

## Dans LocMate
Bloc « ADN de la LP » de `maquette/src/index.css` ; classes `.lm-sky` et `.lm-sky-login` dans `Kit développeurs LocMate/code/ciel.css` ; nuages `Kit développeurs LocMate/ciel/` (c1, c2, c3).
