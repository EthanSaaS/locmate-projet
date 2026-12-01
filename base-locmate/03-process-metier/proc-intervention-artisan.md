---
id: PROC-INTERVENTION-ARTISAN
titre: Confier une intervention à un artisan
rubrique: 03-process-metier
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-INCIDENTS, AUTO-NOTIFICATIONS-INCIDENT, PROD-OFFRES]
sources: [maquette/src/lib/incidentFlow.ts, maquette/src/lib/incidents.ts, maquette/src/store/store.ts, maquette/src/lib/access.ts]
---

# Confier une intervention à un artisan

> **En bref** : avec l'offre Connecter, l'artisan reçoit un lien sécurisé pour envoyer son devis et choisir un créneau parmi les disponibilités du locataire. Sans cette offre, l'agence enregistre elle-même le devis et fixe le rendez-vous.

## Ce qu'il faut savoir
Le lien artisan ne demande pas de compte. Il est rattaché à un incident et à un prestataire, et expire au bout de 30 jours. Un nouveau lien pour le même incident et le même artisan révoque l'ancien.

L'agence choisit ce qu'elle partage : le code d'accès de l'immeuble et le contact du locataire ne sont transmis que si elle l'autorise.

Quand l'artisan propose un créneau, l'agence le confirme ; l'intervention est alors programmée, et le locataire et le propriétaire sont prévenus.

Pour une petite intervention, l'agence peut fixer le rendez-vous directement, sans devis.

La fiche d'intervention (PDF ou texte prêt à coller dans un e-mail ou un SMS) donne l'adresse, l'étage, le rendez-vous, le contact sur place, le problème et les consignes. Elle est réservée au prestataire mandaté.

Après les travaux, l'artisan signale la fin et joint sa facture ; l'agence valide la clôture.

## Chiffres, délais, cas
| Offre | Devis | Rendez-vous | Accord du propriétaire |
|---|---|---|---|
| Automatiser | L'agence enregistre le devis reçu | L'agence fixe le rendez-vous | « vérifiez l'accord du propriétaire prévu au mandat » |
| Connecter | L'artisan dépose son devis par le lien | L'artisan choisit, l'agence confirme | Demandé en ligne au-delà de 500 € |

## Dans LocMate
Fiche incident (« Envoyer à un artisan », « J'ai déjà un devis », « Petite intervention : fixer le rendez-vous », « Relancer l'artisan »), portail artisan, fiches prestataires réutilisables.
Fichiers : `maquette/src/lib/incidentFlow.ts`, `maquette/src/lib/incidents.ts` (`interventionText`, `interventionHtml`), actions `createArtisanLink`, `sendToArtisan`, `bookSlot`, `answerSlot` dans `maquette/src/store/store.ts`.
