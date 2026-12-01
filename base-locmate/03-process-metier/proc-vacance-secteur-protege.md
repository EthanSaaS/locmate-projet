---
id: PROC-VACANCE-SECTEUR-PROTEGE
titre: Logement libéré en secteur protégé - déclaration et Journal de Monaco
rubrique: 03-process-metier
statut: acquis
mis_a_jour: 2026-11-27
liens: [AUTO-OBLIGATIONS-DEPART, PROC-SORTIE-LOCATAIRE, PROC-CREATION-BAIL, DROIT-1235-CHAMP-ELIGIBILITE]
sources: [maquette/src/data/obligations.ts, maquette/src/store/store.ts, maquette/src/screens/BailFlow.tsx, mémoire project-locmate (v24, 2026-10-21)]
---

# Logement libéré en secteur protégé : déclaration et Journal de Monaco

> **En bref** : quand un logement en loi n° 887 ou loi n° 1.235 se libère, l'agence doit déclarer la vacance à la Direction de l'Habitat, puis publier l'offre au Journal de Monaco avant tout nouveau bail. LocMate crée les deux tâches au départ et bloque le bail tant que l'insertion n'est pas validée.

## Ce qu'il faut savoir
La déclaration de vacance a une date limite comptée depuis le jour du départ. Tant qu'elle n'est pas faite, un rappel s'affiche ; une fois la date passée, il devient « Déclaration de vacance en retard ».

L'insertion au Journal de Monaco n'a pas de date limite, mais elle est exigée avant toute signature : elle permet aux personnes prioritaires de postuler.

Chaque obligation se marque « fait » avec sa date et sa référence (numéro d'enregistrement, numéro de parution).

Le secteur libre n'a aucune de ces obligations.

## Chiffres, délais, cas
| Régime | Déclarer la vacance | Insertion au Journal de Monaco |
|---|---|---|
| Loi n° 887 | 8 jours après le départ | Avant tout contrat |
| Loi n° 1.235 (secteur protégé) | 1 mois après le départ | Avant tout contrat |
| Secteur libre | — | — |

## Dans LocMate
Finances › Échéances (panneau des obligations), rappel sur la Carte et dans les notifications, encadré « Insertion au Journal de Monaco » dans l'étape régime du nouveau bail.
Fichiers : `maquette/src/data/obligations.ts` (`DECLARATION_DELAY`, `obligationsOnDeparture`, `vacancyReminder`), actions `completeObligation`, `confirmInsertion` dans `maquette/src/store/store.ts`.
