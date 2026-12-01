---
id: AUTO-OBLIGATIONS-DEPART
titre: Créer les obligations légales au départ du locataire
rubrique: 04-automatisations
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-VACANCE-SECTEUR-PROTEGE, PROC-SORTIE-LOCATAIRE]
sources: [maquette/src/data/obligations.ts, maquette/src/store/store.ts, maquette/src/screens/BailFlow.tsx]
---

# Créer les obligations légales au départ du locataire

> **En bref** : quand l'agence enregistre un départ en loi n° 887 ou loi n° 1.235, LocMate crée seul la déclaration de vacance (avec sa date limite) et l'insertion au Journal de Monaco, et met fin aux appels de loyer.

## Ce qu'il faut savoir
**Déclencheur.** L'enregistrement du départ d'un locataire.

**Ce que LocMate fait.**
- Termine le bail, passe le lot « vacant », retire les appels de loyer après le mois du départ, clôt l'opération de préavis.
- Selon le régime, crée « Déclarer la vacance à la Direction de l'Habitat » (8 jours en loi n° 887, 1 mois en loi n° 1.235) et « Publier l'offre de location au Journal de Monaco ».
- Prévient l'agence (« Avant tout nouveau bail : insertion au Journal de Monaco ») et le propriétaire (« Votre logement est libéré »).
- Affiche le rappel de déclaration, puis « Déclaration de vacance en retard » une fois la date passée.

**Garde-fou.** LocMate ne fait aucune démarche lui-même : l'agence déclare et publie, puis marque « fait » avec la référence. Le nouveau bail reste bloqué à l'étape régime tant que l'insertion n'est pas validée.

## Dans LocMate
Finances › Échéances (obligations), Carte, notifications, étape régime du nouveau bail.
Fichiers : `maquette/src/data/obligations.ts` (`obligationsOnDeparture`), action `recordDeparture` dans `maquette/src/store/store.ts`.
