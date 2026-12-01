---
id: MARQUE-EXPRESSIONS
titre: Sept expressions, une par type d'action
rubrique: 08-marque
statut: acquis
mis_a_jour: 2026-11-27
liens: [MARQUE-PERSONNAGE, MARQUE-MOTION]
sources: [Kit développeurs LocMate/LISEZ-MOI.md, Kit développeurs LocMate/code/Mate.tsx, maquette/src/ui/Shell.tsx]
---

# Sept expressions, une par type d'action

> **En bref** : le nuage a sept expressions. Chacune dit ce que LocMate est en train de faire : terminé, à valider, en lecture, en calcul, à vérifier, rien à faire.

## Ce qu'il faut savoir
Seuls les yeux changent. Couleur des yeux `#0b2f80`.

Choisir l'expression d'après le sens de l'action, jamais pour décorer.

## Chiffres, délais, cas
| Expression | Sens |
|---|---|
| `neutre` | Le logo, l'état par défaut |
| `content` | C'est fait : tâche terminée, tout est prêt |
| `clin` | LocMate a préparé quelque chose, à valider |
| `regarde` | Il lit un document ou attend un fichier |
| `concentre` | Il calcule ou rédige |
| `surpris` | Quelque chose est à vérifier ou manque |
| `repos` | Rien à faire, liste vide |

Exemples relevés dans la maquette (largeur du nuage en px) :
| Écran | Endroit | Expression | Largeur |
|---|---|---|---|
| Carte | Bloc « À faire » | `clin` déplié, `neutre` replié, `repos` vide | 54 |
| Finances | Carte « Votre relevé bancaire » | `content` traité, `regarde` en cours, `surpris` en retard, `concentre` sinon | 62 |
| Finances | Opérations : « Tout est classé » | `content` | 84 |
| Biens | Recherche sans résultat | `surpris` | 96 |
| Fiche du bien | « Ce bien est prêt à être loué » / « Fiche à compléter avant le bail » | `content` / `surpris` | 84 |
| Parcours locatif | Engagement de location prérempli | `clin` | 70 |
| Parcours locatif | « Le contrat se rédige… » | `concentre` | 40 |
| Notifications | Une ligne | `content` loyer rapproché, `regarde` nouveau message, `clin` autres | 40 |

Le tableau complet est dans `Kit développeurs LocMate/LISEZ-MOI.md`, section 4.

## Dans LocMate
Type `MateMood` (`maquette/src/ui/kit.tsx`) ; images prêtes `Kit développeurs LocMate/nuage/expressions/locmate-<expression>.png` ; yeux seuls `nuage/yeux/yeux-<expression>.svg`. Canvas de référence : https://claude.ai/artifact/SSaf5Qnr22NHLVkk6Yq92A
