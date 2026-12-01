---
id: DOC-CLAUSES-PERSONNALISEES
titre: Ajouter une clause au bail sans toucher au modèle
rubrique: 05-documents
statut: acquis
mis_a_jour: 2026-11-27
liens: [DOC-BAIL-CIM-2025, DOC-BAIL-PROVISOIRE, DOC-MOTEUR-MODELES]
sources: [maquette/src/contracts/clauses.ts, maquette/src/contracts/provisoire.ts, LocMate_Specification_Creation_Bien_Bail.docx]
---

# Ajouter une clause au bail sans toucher au modèle

> **En bref** : à la page « Options » du bail, l'agent ajoute une clause en donnant d'abord le numéro d'article, puis le texte. LocMate la place sous l'article existant, ou crée un nouvel article avant les signatures.

## Ce qu'il faut savoir
« Ajouter une clause personnalisée » : numéro d'article d'abord, texte ensuite. Plusieurs clauses sont possibles.

**Article existant** : la clause s'ajoute sous le texte de l'article, après le texte du modèle, sans le modifier. À numéro identique, la suivante se place sous la précédente, dans l'ordre de saisie.

**Numéro inexistant** : LocMate crée un nouvel article, titré « N. CLAUSE PARTICULIÈRE », placé dans l'ordre des numéros, avant la formule « Fait en … » et les signatures.

**Contrat provisoire** (1.235, 887, bureau) : les clauses forment une section « CLAUSES PERSONNALISÉES », avec un sous-titre « Article N » par numéro.

Les clauses apparaissent dans le récapitulatif « Tout est prêt ».

## Chiffres, délais, cas
| Saisie | Résultat dans le bail CIM |
|---|---|
| Deux clauses à l'article 2 | Elles s'empilent sous le texte de l'article 2 |
| Une clause à l'article 15 | Nouvel article « 15. CLAUSE PARTICULIÈRE » avant les signatures |

## Dans LocMate
- Insertion : `insertClauses`, `sortedClauses`, `NEW_ARTICLE_TITLE` dans `maquette/src/contracts/clauses.ts`.
- Page « Options » : `maquette/src/screens/BailLibre.tsx`.
