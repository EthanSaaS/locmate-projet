---
id: PROC-SORTIE-LOCATAIRE
titre: La sortie du locataire, du préavis au départ
rubrique: 03-process-metier
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-ETAT-DES-LIEUX, PROC-RESTITUTION-DEPOT, PROC-VACANCE-SECTEUR-PROTEGE, AUTO-OBLIGATIONS-DEPART]
sources: [maquette/src/store/store.ts, maquette/src/data/seed.ts, maquette/src/lib/planning.ts, maquette/src/data/obligations.ts]
---

# La sortie du locataire, du préavis au départ

> **En bref** : à réception du préavis, l'agence suit quatre étapes : préavis enregistré, accusé de réception, état des lieux de sortie, dépôt de garantie. Le jour du départ, elle l'enregistre : le bail se termine, le logement devient vacant et les appels de loyer s'arrêtent.

## Ce qu'il faut savoir
Un bail en préavis fait apparaître « État des lieux de sortie » dans ce qui attend une date du Planning, tant qu'aucun rendez-vous n'est pris.

Enregistrer le départ :
- le bail passe « terminé » à la date du départ ;
- le lot devient « vacant » (à louer) ;
- plus aucun appel de loyer après le mois du départ (les échéances déjà réglées restent) ;
- l'opération de préavis est close ;
- le propriétaire est prévenu : « Votre logement est libéré ».

En secteur protégé (loi n° 887 ou loi n° 1.235), le départ crée aussi deux obligations légales (voir PROC-VACANCE-SECTEUR-PROTEGE).

## Chiffres, délais, cas
| Étape du préavis | Fait par |
|---|---|
| Préavis reçu et enregistré | Agence |
| Accusé de réception envoyé | Agence |
| État des lieux de sortie planifié | Agence (rendez-vous au Planning) |
| Traitement du dépôt de garantie | Agence (décompte), voir PROC-RESTITUTION-DEPOT |

## Dans LocMate
Fiche du bien (enregistrer le départ), opérations de préavis, Planning (« À planifier »).
Fichiers : action `recordDeparture` dans `maquette/src/store/store.ts`, `maquette/src/lib/planning.ts` (`useToPlan`).
