---
id: PROC-CYCLE-LOCATIF
titre: Le cycle d'un bien géré, de la mise sous gestion à la relocation
rubrique: 03-process-metier
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-MISE-SOUS-GESTION, PROC-PARCOURS-LOCATIF, PROC-VIE-DU-BAIL, PROC-SORTIE-LOCATAIRE, AUTO-CARTE]
sources: [maquette/src/domain/property.ts, maquette/src/domain/parcours.ts, maquette/src/lib/leaseTasks.ts, maquette/src/store/store.ts]
---

# Le cycle d'un bien géré, de la mise sous gestion à la relocation

> **En bref** : un bien suit toujours la même boucle : il entre sous gestion, il est loué, le bail vit (loyers, révisions, incidents), le locataire part, et le bien est reloué. LocMate accompagne chaque étape et garde l'historique du bien d'un locataire à l'autre.

## Ce qu'il faut savoir
Un bien survit aux changements de locataire. Il peut porter plusieurs baux successifs ; son historique reste attaché à lui.

Chaque étape a son process et son écran. Les fiches PROC- les décrivent dans l'ordre ci-dessous.

Le principe constant : LocMate prépare, calcule et rappelle ; une personne de l'agence valide ce qui engage (bail, révision, courrier, retenue, virement).

## Chiffres, délais, cas
| Étape | Ce qui se passe | Fiche |
|---|---|---|
| 1. Mise sous gestion | Fiche du bien, propriétaires, mandat | PROC-MISE-SOUS-GESTION |
| 2. Mise en location | Candidat, engagement, bail, avant l'entrée | PROC-PARCOURS-LOCATIF |
| 3. Entrée | Bail signé et activé, état des lieux d'entrée | PROC-ENTREE-LOCATAIRE, PROC-ETAT-DES-LIEUX |
| 4. Vie du bail | Avis d'échéance, encaissements, relances, indexation, assurance, incidents | PROC-VIE-DU-BAIL |
| 5. Échéance | Renouveler, donner congé ou laisser se reconduire | PROC-ECHEANCE-BAIL |
| 6. Sortie | Préavis, état des lieux de sortie, départ, dépôt de garantie | PROC-SORTIE-LOCATAIRE |
| 7. Vacance | Obligations légales en secteur protégé, puis relocation | PROC-VACANCE-SECTEUR-PROTEGE |

## Dans LocMate
La Carte est le point d'entrée : le panneau du lot lance ou reprend chaque parcours, et le bloc « À faire aujourd'hui » remonte ce qui doit être traité. Statuts du lot : vacant, en signature, loué, en préparation.
Fichiers : `maquette/src/domain/property.ts`, `maquette/src/store/store.ts`.
