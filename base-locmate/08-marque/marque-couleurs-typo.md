---
id: MARQUE-COULEURS-TYPO
titre: Couleurs et polices
rubrique: 08-marque
statut: à trancher
mis_a_jour: 2026-11-27
liens: [MARQUE-LOGO, MARQUE-FOND-CIEL, MARQUE-DESIGN-PRO]
sources: [maquette/src/index.css, Kit développeurs LocMate/LISEZ-MOI.md, memory/project-locmate.md, memory/feedback-refonte-lumineux.md]
---

# Couleurs et polices

> **En bref** : un bleu lumineux, une encre marine, peu d'autres couleurs. Plus Jakarta Sans pour le texte, Bricolage Grotesque pour les titres.

## Ce qu'il faut savoir
**Une seule couleur d'accent** : le bleu du logo. Les autres couleurs servent aux statuts.

**Polices** :
- Plus Jakarta Sans (400 à 800) : tout le texte et le nom « LocMate » ;
- Bricolage Grotesque 650 : titres de page (titre de page en 46 px, sous-titre encre 17 px) ;
- Instrument Serif italique : accents dans le film « vision » uniquement.

**Chiffres tabulaires** (toutes les mêmes largeurs) pour les montants, alignés à droite.

**Système « Monaco lumineux »** (26/10/2026) : 7 tailles de texte, arrondis 12 / 16 / 28 px, 2 ombres.

**Plus de trait sous les titres** depuis le 20/11/2026.

## Chiffres, délais, cas
| Rôle | Nom | Code |
|---|---|---|
| Encre (texte, logo) | ink / navy | `#0b1530` (logo `#0a1430`) |
| Bleu de marque | brand | `#1f6bff` |
| Bleu électrique (actif) | electric | `#0a4fe0` |
| Point du logo | — | `#0b3fd0` |
| Ciel | sky | `#2e9bff` |
| Fond clair | mist | `#f6f8fd` |
| Texte courant | body | `#3b4560` |
| Texte discret | muted | `#5b6478` |
| Filets | line | `#e7ebf4` |
| Succès | ok | `#067647` (fond `#ecfdf3`) |
| Attention | warn | `#b54708` (fond `#fff6e8`) |
| Critique | crit | `#c0352b` (fond `#fef1ef`) |
| Montant reversé au propriétaire (documents) | — | `#0f7a4a` |

Sur mobile : bleu clair = à jour, rouge = en retard ou à régler.

## Dans LocMate
Variables `--color-*` et `--font-sans` en tête de `maquette/src/index.css`. Polices chargées depuis Google Fonts (voir le kit développeurs).

## À trancher
- Documents (bail, engagement, mandat) en police LocMate (Plus Jakarta Sans) au lieu de Georgia : proposé sur le canvas le 17/11/2026, en attente de validation.
