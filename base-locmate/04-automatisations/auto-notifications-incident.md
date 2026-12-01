---
id: AUTO-NOTIFICATIONS-INCIDENT
titre: Prévenir les bonnes personnes à chaque étape d'un incident
rubrique: 04-automatisations
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-INCIDENTS, PROC-INTERVENTION-ARTISAN, AUTO-TACHES-EQUIPE]
sources: [maquette/src/store/store.ts, maquette/src/data/extra.ts]
---

# Prévenir les bonnes personnes à chaque étape d'un incident

> **En bref** : à chaque changement d'étape d'un incident, LocMate journalise et notifie automatiquement le locataire, le propriétaire ou l'agence, avec le libellé adapté à chacun.

## Ce qu'il faut savoir
**Déclencheur.** Un changement d'étape de l'incident, ou une réponse du locataire ou de l'artisan.

**Ce que LocMate fait.** Écrit l'étape au journal de l'incident et envoie la notification prévue (voir tableau). Chaque partie ne voit dans le fil que ce qui lui est adressé.

**Garde-fou.** Les notifications informent ; elles ne décident rien. Le passage d'étape reste fait par l'agence (ou par l'artisan via son lien, puis confirmé par l'agence). Une notification n'apparaît que si l'offre comprend la fonction dont elle vient.

## Chiffres, délais, cas
| Événement | Qui est prévenu | Message |
|---|---|---|
| Prise en charge | Locataire | « Demande prise en charge » |
| Devis à valider | Propriétaire | « Un devis attend votre validation » |
| Intervention programmée | Locataire et propriétaire | « Intervention programmée » (date et heure) |
| Travaux terminés | Locataire et propriétaire | « Intervention terminée » |
| Clôture avec facture au propriétaire | Propriétaire | « Facture ajoutée à votre relevé » |
| Locataire plus disponible | Agence | « Rendez-vous à replanifier » |
| Nouvel incident | Gestionnaire | Alerte (journal des actions automatiques) |

## Dans LocMate
Fiche incident, notifications (cloche, applications locataire et propriétaire). Absent de l'édition MVP.
Fichiers : action `setTicketStage`, `tenantReschedule`, `tenantAnswerSlot` dans `maquette/src/store/store.ts`, `maquette/src/data/extra.ts` (`TICKET_STAGE`).
