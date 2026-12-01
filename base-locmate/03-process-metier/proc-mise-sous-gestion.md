---
id: PROC-MISE-SOUS-GESTION
titre: Mettre un bien sous gestion
rubrique: 03-process-metier
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-CYCLE-LOCATIF, PROC-MISSIONS-TERRAIN, DOC-MANDAT, PROD-BIENS-ET-BAUX]
sources: [maquette/src/domain/onboarding.ts, maquette/src/domain/sheet.ts, maquette/src/domain/party.ts, maquette/src/screens/ParcoursLocatif.tsx, mémoire project-locmate (2026-10-30, 2026-11-04)]
---

# Mettre un bien sous gestion

> **En bref** : l'agence saisit le bien en quelques informations, rattache ses propriétaires et son mandat, puis complète la fiche du bien. Sans mandat valide, aucun parcours de location ne peut démarrer.

## Ce qu'il faut savoir
Le parcours « Nouveau bien sous gestion » tient en un formulaire : type de bien, secteur (pour l'habitation seulement ; « libre » sinon), adresse à Monaco, nom de l'immeuble s'il est nouveau. Le numéro, l'étage et le propriétaire peuvent attendre.

Le mandat est établi par bien. Il est soit importé (PDF), soit créé dans LocMate. Un mandat créé passe par l'écran « Vérifiez le mandat ». Le mandat porte un type (gestion ou location seule), une durée, une date de fin et des honoraires.

Un bien peut avoir plusieurs propriétaires. Le premier saisi est le propriétaire du lot ; les autres ont leur quote-part sur le bien.

L'identité de chaque propriétaire vit sur sa fiche propriétaire, une seule fois. Le mandat, l'engagement et le bail la relisent : rien n'est ressaisi. Pour une société, on ajoute la personne qui la représente (« Représentée par »).

La fiche du bien est la source unique des données reprises par le bail. Ce qui y est obligatoire, facultatif ou masqué dépend du secteur ; c'est un réglage, pas une règle codée.

On peut s'arrêter à tout moment : « Revenir plus tard » garde un brouillon, listé dans Biens.

## Chiffres, délais, cas
| Cas | Ce que fait LocMate |
|---|---|
| Immeuble et numéro déjà connus | Propose « Ouvrir la fiche existante » (pas de doublon) |
| Mandat expiré | Le lot affiche « Mandat expiré » ; pas de nouveau parcours locatif |
| Lot voisin du même immeuble | Duplication de la fiche : seul ce qui diffère est à modifier |
| Secteur « autre » ou « à confirmer » | Secteur à compléter avant tout bail |

## Dans LocMate
Écrans « Nouveau bien sous gestion » (`/nouveau-bien`), « Fiche du bien », Paramètres › fiche par secteur.
Fichiers : `maquette/src/domain/onboarding.ts`, `maquette/src/domain/sheet.ts`, `maquette/src/domain/party.ts`.
