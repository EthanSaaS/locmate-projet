---
id: DROIT-1235-BAIL-ET-DECLARATION
titre: Secteur protégé, bail écrit, déclaration sous 8 jours et visa
rubrique: 01-droit-monaco
statut: acquis
mis_a_jour: 2026-11-27
liens: [DROIT-1235-CHAMP-ELIGIBILITE, DROIT-1235-DUREE-ET-LOYER, DOC-BAIL-PROVISOIRE, DROIT-POINTS-OUVERTS]
sources: [maquette/src/data/legal.ts, maquette/src/screens/BailFlow.tsx]
---

# Secteur protégé, bail écrit, déclaration sous 8 jours et visa

> **En bref** : en loi n° 1.235, le bail est écrit avec un état des lieux annexé, le loyer est justifié par des références remises avant la signature, et la location est déclarée au Ministre d'État dans les 8 jours avec une copie du bail enregistré.

## Ce qu'il faut savoir
**Loyer initial et références** (art. 18) : le loyer est fixé par comparaison avec des locaux comparables du même secteur. La liste des références est remise au locataire avant la signature.

**Bail écrit et état des lieux** (art. 9 et 10) : le bail comporte les mentions prévues (dates, désignation, loyer et révision, dépôt, etc.). Un état des lieux est annexé.

**Déclaration de location** (arrêté art. 3, 4 et 5 ; loi art. 35) : le propriétaire, ou son mandataire déclaré, déclare la location au Ministre d'État, mention « Direction de l'Habitat ». Il joint les éléments qui justifient la catégorie du locataire et une copie du **bail enregistré** (bail passé à l'administration fiscale, qui perçoit les droits).

**Visa du bail** (art. 35) : la Direction de l'Habitat vise le bail, notamment quand il est consenti à une personne non protégée après publications infructueuses. Le bail est établi sur le modèle de l'Habitat.

## Chiffres, délais, cas
| Formalité | Délai | Pièce |
|---|---|---|
| Liste des références de loyer | Avant la signature | Liste des références remise |
| Bail écrit + état des lieux | À la signature | Bail signé et état des lieux |
| Déclaration de location | 8 jours après la conclusion du bail | Copie de la déclaration et du bail enregistré |
| Visa (cas de l'art. 35) | 8 jours (transmission de la copie visée) | Bail visé |

## Dans LocMate
- Règles `r-references`, `r-bail-ecrit`, `r-declaration`, `r-visa` : `maquette/src/data/legal.ts`. La déclaration apparaît dans le dossier de conformité du bail avec sa date limite.
- Carte « Démarches Habitat (loi n° 1.235) » dans la création du bail : case « Bail établi sur le modèle de l'Habitat », N° de visa, date du visa, nombre d'exemplaires. « Visa, exemplaires, règles de loyer et de révision : rappels générés, aucune démarche envoyée automatiquement » : `maquette/src/screens/BailFlow.tsx`.
- Le contrat utilisé dans le parcours locatif est le contrat provisoire « modèle à confirmer » : voir DOC-BAIL-PROVISOIRE.

## À trancher
- Visa ou déclaration : la loi (art. 35) parle de visa, l'arrêté (art. 3) d'une déclaration sous 8 jours avec copie du bail enregistré. Quand chaque formalité s'applique-t-elle ? (point ouvert du référentiel)
