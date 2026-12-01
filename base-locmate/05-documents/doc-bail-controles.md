---
id: DOC-BAIL-CONTROLES
titre: Un bail incomplet ne sort jamais, LocMate dit quoi corriger
rubrique: 05-documents
statut: acquis
mis_a_jour: 2026-11-27
liens: [DOC-BAIL-CIM-2025, DOC-MOTEUR-MODELES, DOC-BAIL-GENERATION-ENVOI]
sources: [maquette/src/contracts/libre.ts, maquette/src/contracts/engine.ts, maquette/src/contracts/cim.test.ts, maquette/src/screens/BailLibre.tsx]
---

# Un bail incomplet ne sort jamais, LocMate dit quoi corriger

> **En bref** : avant de produire le contrat, LocMate vérifie chaque donnée et cherche tout texte de substitution resté dans le document. Une erreur bloque l'envoi et renvoie au bon champ ; un avertissement informe sans bloquer.

## Ce qu'il faut savoir
**Deux niveaux** : une **erreur** (donnée manquante ou incohérente) bloque ; un **avertissement** (écart avec la suggestion) laisse passer. Chaque message est en langage simple, avec la page et le champ à corriger. Un clic y mène directement.

**Garde finale** : même si toutes les données sont là, le générateur refuse de produire le contrat s'il reste un texte de substitution ou une phrase en doublon. Seule exception : la phrase que le modèle d'origine répète volontairement (clauses 6.2 et 6.3).

On ne passe pas une page incomplète (« Pour continuer : … »), mais on peut toujours quitter (« Revenir plus tard »). À l'envoi, ce qui manque s'affiche en rouge plutôt que de griser le bouton.

## Chiffres, délais, cas
Erreurs bloquantes (exemples de messages) :
| Page | Contrôle |
|---|---|
| Parties | Bailleur ; agence : nom, adresse, RCI, gérant ; au moins un preneur ; civilité, prénom et nom, date et lieu de naissance, nationalité, adresse (« Demeurant ») ; raison sociale pour une société |
| Bien | Immeuble, rue, nombre de pièces, numéro, lot de copropriété, étage, composition, état (neuf ou bon) ; numéro et lot de la cave ou du parking |
| Durée | Début, fin, fin après le début |
| Loyer et charges | Loyer annuel > 0 ; mode de paiement ; jour entre le 1er et le 28 ; si hors charges : charges par période et charges annuelles > 0 |
| Dépôt et indexation | Dépôt > 0 ; pas de dépôt à l'agence sans agence ; indice IRL ou ICC ; trimestre et année de base ; valeur de l'indice ; première indexation après le début ; lieu et date de signature ; 2, 3 ou 4 exemplaires |
| Envoi | Date de signature ; e-mail valide de chaque bailleur et preneur |

Textes de substitution détectés : variable non remplie, « XXX », « X » isolé, « … », pointillés « ……… », date « 00/00 », « EN CHIFFRE / EN LETTRES », crochets, alternative « (/…) », accords « (s) » / « (e) », alternative « / », valeurs « undefined », « NaN », « null ».

Avertissements : charges annuelles différentes des charges par période × nombre de périodes ; dépôt différent de trois mois de loyer et charges (« Ce n'est pas bloquant »).

## Dans LocMate
- Contrôles : `checkLease` et `generateDoc` dans `maquette/src/contracts/libre.ts` ; détection : `findPlaceholders`, `findDuplicates` dans `maquette/src/contracts/engine.ts`.
- Affichage « Pour continuer : … » et erreurs d'envoi : `maquette/src/screens/BailLibre.tsx`.
