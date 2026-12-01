# Kit d'intégration LocMate : logo, fond ciel, nuage

Ce dossier contient tout ce qu'il faut pour reprendre dans le produit MVP trois éléments de la maquette : le logo, le fond ciel des pages et le nuage LocMate avec ses expressions.

Le canvas qui l'accompagne montre le rendu attendu et le tableau « quelle expression pour quelle fonction » : https://claude.ai/artifact/SSaf5Qnr22NHLVkk6Yq92A

Référence dans la maquette : `src/ui/kit.tsx` (composants `Mate`, `Symbol`, `Wordmark`) et `src/index.css` (section « ADN de la LP »).

## Polices

- Plus Jakarta Sans (400 à 800) : texte, nom « LocMate ».
- Bricolage Grotesque (650) : titres de page.

```html
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
```

## 1. Le nuage

Une seule image, `nuage/mate-base.png` (le nuage sans yeux), et un SVG posé par-dessus pour les yeux. Seuls les yeux changent.

```tsx
import { Mate } from './code/Mate'

<Mate width={54} mood="clin" />
```

- `width` : largeur en pixels. La hauteur suit (proportions 1032 × 620).
- `mood` : l'une des sept expressions ci-dessous.
- Le composant n'a aucune dépendance (ni Tailwind, ni bibliothèque). Adaptez le chemin de l'import de l'image à votre projet.

| `mood` | Sens | Yeux (repère 1032 × 620) |
|---|---|---|
| `neutre` | Le logo, l'état par défaut | 2 traits 54 × 112 |
| `content` | C'est fait : tâche terminée, tout est prêt | 2 arcs, trait de 32 |
| `clin` | LocMate a préparé quelque chose, à valider | 1 trait + 1 arc |
| `regarde` | Il lit un document ou attend un fichier | traits décalés de 46 vers la droite |
| `concentre` | Il calcule ou rédige | traits 54 × 62, +6 en y |
| `surpris` | Quelque chose est à vérifier ou manque | 2 ronds de rayon 40 |
| `repos` | Rien à faire, liste vide | traits 70 × 26, +20 en y |

Œil gauche x = 441, œil droit x = 604, ligne des yeux y = 319, couleur `#0b2f80`.

Hors React :

- `nuage/expressions/locmate-<mood>.png` : les sept expressions déjà composées, fond transparent, 1032 × 620.
- `nuage/yeux/yeux-<mood>.svg` : les yeux seuls, à superposer à `mate-base.png` (même cadre, même proportions).

## 2. Le logo

Le logo est le nuage (expression `neutre`) suivi du nom.

```tsx
import { Logo } from './code/Logo'

<Logo size={17} />        // en-tête de l'application
<Logo size={52} />        // écran de connexion
<Logo size={17} dark />   // sur fond sombre
```

| Emplacement | Nuage | Nom | Écart |
|---|---|---|---|
| En-tête de l'application | 36 px | 17 px | 8 px |
| Écran de connexion | 118 px | 52 px | 16 px |

- Nom : Plus Jakarta Sans 800, interlettrage `-0.03em`, couleur `#0a1430`.
- Point après le nom : rond de `0.27em`, `#0b3fd0`, marge gauche `0.06em`. Sur fond clair uniquement.
- Sur fond sombre : « Loc » en blanc, « Mate » en dégradé `#5b9bff → #9fd0ff`, sans point.
- `logo/locmate-logo-encre.png` et `logo/locmate-logo-blanc.png` : le logo en image, fond transparent, pour les usages hors application (e-mails, documents).
- `logo/favicon-locmate-cloud.png` : favicon, 172 × 172.

## 3. Le fond ciel

Tout est en CSS : un dégradé long, un halo et trois nuages immobiles en haut de page. Fichier `code/ciel.css`, images dans `ciel/`.

```html
<main class="lm-sky">
  <h1>Finances</h1>
  <p>Phrase sous le titre.</p>
</main>
```

- `.lm-sky` se pose sur le conteneur qui défile : le ciel part avec la page (`background-attachment: local`), puis le fond reste `#f1f6fe`.
- `.lm-sky-login` : variante plus soutenue, plein écran, pour la connexion.
- Les chemins `url('../ciel/…')` sont relatifs à `code/ciel.css` : adaptez-les à votre arborescence.

| Hauteur | Couleur |
|---|---|
| 0 px | `#6aa6f4` |
| 160 px | `#8fbcf6` |
| 420 px | `#b4d2fa` |
| 760 px | `#d6e7fd` |
| 1 150 px | `#e6effd` |
| 1 500 px et au-delà | `#f1f6fe` |

## 4. Quelle expression pour quelle fonction (périmètre du MVP)

Relevé dans la maquette. La largeur est celle du nuage, en pixels.

| Écran | Endroit | Expression | Largeur |
|---|---|---|---|
| Carte | Bloc « À faire », tenu par le nuage (clic = replier) | `clin` déplié, `neutre` replié, `repos` s'il n'y a rien à faire | 54 |
| Carte | « Aucun rendez-vous aujourd'hui » | `repos` | 44 |
| Finances | Carte « Votre relevé bancaire » | `content` tout est traité, `regarde` relevé en cours, `surpris` en retard, `concentre` sinon | 62 |
| Finances | Import du relevé bancaire | `regarde` | 72 |
| Finances | Appels de fonds à valider | `clin` | 54 |
| Finances | Opérations : dépôt et lecture d'une facture | `regarde` | 54 |
| Finances | Opérations : « Tout est classé » | `content` | 84 |
| Biens | Recherche sans résultat | `surpris` | 96 |
| Fiche du bien | « Ce bien est prêt à être loué » / « Fiche à compléter avant le bail » | `content` / `surpris` | 84 |
| Fiche du bien | Règles du bail | `concentre` | 40 |
| Nouveau bien | « Lu dans le bail : vérifiez ci-dessous » | `clin` | 48 |
| Nouveau bien | Lecture d'une pièce d'identité | `regarde` | 46 |
| Parcours locatif | Engagement de location prérempli | `clin` | 70 |
| Parcours locatif | Bail, « Qui signe ce bail ? » | `regarde` | 76 |
| Parcours locatif | Bail, dates, durée, loyer | `clin` | 76 |
| Parcours locatif | Bail, indexation et dépôt | `concentre` | 76 |
| Parcours locatif | Bail, lecture d'une pièce | `regarde` en cours, `content` terminée | 40 |
| Parcours locatif | « Ce que LocMate va générer » / « Le contrat se rédige… » | `clin` / `concentre` | 40 |
| Notifications | En-tête du panneau | `clin` s'il y en a, `repos` sinon | 42 |
| Notifications | Une ligne | `content` loyer rapproché, `regarde` nouveau message, `clin` pour les autres | 40 |
| Notifications | Message de confirmation (toast) | `content` | 50 |

## 5. Règles d'usage

1. Seuls les yeux changent. Le nuage n'est jamais recoloré, déformé ni retourné.
2. Le nuage apparaît là où LocMate lit, calcule, prépare ou a terminé quelque chose, pas en décoration.
3. Dans les textes, il s'appelle « LocMate », jamais « Mate ».
4. Pas de mot « IA », pas de bulle de discussion autour du nuage.
5. Largeur minimale 36 px. En dessous, les yeux ne se lisent plus.
6. Sur le choix « À partir du bail » (nouveau bien), pas de nuage.
