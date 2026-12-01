---
id: PROC-INCIDENTS
titre: Traiter un incident, du signalement à la clôture
rubrique: 03-process-metier
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-INTERVENTION-ARTISAN, PROC-INCIDENT-ASSURANCE, AUTO-NOTIFICATIONS-INCIDENT, AUTO-SUGGESTIONS-INCIDENT]
sources: [maquette/src/lib/incidents.ts, maquette/src/lib/incidentFlow.ts, maquette/src/data/extra.ts, maquette/src/screens/Interventions.tsx]
---

# Traiter un incident, du signalement à la clôture

> **En bref** : un incident suit quatre étapes visibles : Problème, Devis, Intervention, Terminé. À chaque moment, LocMate dit qui doit agir et propose une seule action principale. Un devis au-delà de 500 € demande l'accord du propriétaire.

## Ce qu'il faut savoir
Le locataire signale depuis son application (texte, photos, disponibilités). L'agence choisit : « L'agence gère : prendre en charge », ou « L'assurance gère : suivre seulement ».

Derrière les quatre étapes, neuf statuts détaillés servent à la traçabilité et aux notifications. L'utilisateur n'a pas à les manipuler.

Chaque statut a trois libellés, selon qui le lit : agence, locataire, propriétaire.

La fiche indique toujours qui est attendu : « À vous de jouer », « En attente de l'artisan », « En attente du propriétaire », « En attente du locataire », ou « Suivi · géré par l'assurance ».

L'incident se clôture avec la facture finale, enregistrée en comptabilité. Si la facture n'est pas à la charge de l'agence, le propriétaire est prévenu qu'elle s'ajoute à son relevé.

## Chiffres, délais, cas
| Statut (agence) | Prochaine action | Qui | Pour quand |
|---|---|---|---|
| Signalé | Prendre en charge | Agence | Jour même si urgent, sinon J+1 |
| À qualifier | Catégorie, urgence, accès au logement | Agence | Jour même si urgent, sinon J+2 |
| Intervention à organiser | Choisir un prestataire ou demander des devis | Agence | J+0 si urgent, sinon J+2 |
| Devis en attente | Recevoir puis comparer les devis | Prestataire, puis agence | J+3, puis J+1 |
| Validation nécessaire | Valider ou refuser le devis | Propriétaire | 3 jours après la demande |
| Intervention programmée | Intervenir à la date fixée | Prestataire | Date du rendez-vous |
| Résolu | Enregistrer la facture finale | Agence | J+7 |
| Clôturé | — | — | — |

Seuil de validation par l'agence sans accord préalable du propriétaire : 500 € (valeur de démonstration, à paramétrer par mandat).

## Dans LocMate
Écran « Incidents » (`/interventions`) : centre de suivi et fiche « façon livraison », fil d'échanges à trois. Offre Automatiser (`incident_management`), rôles administrateur et gestionnaire. Absent de l'édition MVP.
Fichiers : `maquette/src/lib/incidents.ts` (`nextAction`, `OWNER_THRESHOLD`), `maquette/src/lib/incidentFlow.ts` (`situation`, `PHASES`), `maquette/src/data/extra.ts` (`TICKET_STAGE`).
