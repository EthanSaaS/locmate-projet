---
id: AUTO-CARTE
titre: La carte de toutes les automatisations de LocMate
rubrique: 04-automatisations
statut: acquis
mis_a_jour: 2026-11-27
liens: [AUTO-PRINCIPES, PROC-CYCLE-LOCATIF]
sources: [maquette/src/store/store.ts, maquette/src/data/threads.ts, maquette/src/data/reminders.ts, maquette/src/lib/leaseTasks.ts, LocMate - Indexation des loyers.pdf (26/11/2026)]
---

# La carte de toutes les automatisations de LocMate

> **En bref** : la liste complète de ce que LocMate fait seul, avec son déclencheur, son mode et ce qui reste à l'humain. « Auto » : LocMate agit seul. « À valider » : LocMate prépare, une personne décide.

## Ce qu'il faut savoir
Les règles communes (deux modes, rien de juridique ni d'argent sans humain, traçabilité) sont dans AUTO-PRINCIPES.

Les neuf automatisations listées dans Paramètres (a1 à a9) sont complétées par les relances réglables, les tâches de bail, les règles d'équipe et les automatismes déclenchés par une action (départ, signature, facture).

## Chiffres, délais, cas
**Loyers et argent**
| Fiche | Déclencheur | Mode | Ce qui reste à l'humain |
|---|---|---|---|
| AUTO-AVIS-ECHEANCE | 20 j avant la période (le 25 du mois) | Auto (MVP : téléchargement) | Vérifier, débloquer, télécharger ou envoyer |
| AUTO-RAPPROCHEMENT-RELEVE | Import d'un relevé | Auto | Confirmer les « à vérifier », identifier le reste |
| AUTO-RELEVE-A-IMPORTER | Rythme d'import | Auto | Importer le relevé |
| AUTO-DETECTION-RETARDS | Chaque jour 07:15, J+5 | Auto | — |
| AUTO-RELANCES-LOYERS | J+5 / J+15 / J+30 | Auto puis à valider | Valider la relance formelle et la mise en demeure, poster le recommandé |
| AUTO-QUITTANCES | Règlement complet | Auto | — |
| AUTO-COMMISSIONS | Chaque encaissement | Auto | Virer les honoraires |
| AUTO-MOTEUR-RELEVE | Chaque calcul de relevé | Auto (contrôles) | Corriger par écriture, contrôler le solde d'ouverture |
| AUTO-REVERSEMENTS | Le 10 (et le 20) | À valider | Approuver, faire les virements |
| AUTO-COMPTES-RENDUS-GESTION | Le 5 après le trimestre | À valider (désactivée) | Relire, envoyer |
| AUTO-APPEL-FONDS | Facture non couverte | À valider | Valider, envoyer |
| AUTO-RELANCES-APPELS-FONDS | J+10 / J+20 | Auto puis à valider | Valider la seconde relance |
| AUTO-CALENDRIER-ALERTES | Jours du calendrier du mois | Auto (alerte) | Faire la tâche, la marquer faite |

**Bail**
| Fiche | Déclencheur | Mode | Ce qui reste à l'humain |
|---|---|---|---|
| AUTO-ACTIVATION-BAIL | Création puis signature du bail | Auto | Contrôler, envoyer en signature |
| AUTO-ALERTES-BAIL | Dates du bail (M-4, M-1, J-20) | Auto (tâche) | Décider, traiter |
| AUTO-INDEXATION | Lecture INSEE 12 h 45 ; M-1 avant révision | À valider | Valider, confirmer baisse ou plafond légal, ou écarter |
| AUTO-ALERTES-ASSURANCE | J−30 / J / J+15 | Auto puis à valider | Valider les relances, recevoir l'attestation |

**Sortie et dépôt**
| Fiche | Déclencheur | Mode | Ce qui reste à l'humain |
|---|---|---|---|
| AUTO-OBLIGATIONS-DEPART | Départ enregistré (loi 887, loi 1.235) | Auto (tâches) | Déclarer, publier, saisir la référence |
| AUTO-EDL-SUITES | Signature de l'état des lieux | Auto | Choisir les anomalies à suivre |
| AUTO-RAPPELS-DEPOT | Sortie ; J+45 ; J+57 | Auto | Chiffrer les retenues, envoyer, virer |

**Incidents et équipe**
| Fiche | Déclencheur | Mode | Ce qui reste à l'humain |
|---|---|---|---|
| AUTO-NOTIFICATIONS-INCIDENT | Changement d'étape | Auto | Faire avancer l'incident |
| AUTO-SUGGESTIONS-INCIDENT | Incident ouvert | Suggestion | Appliquer ou ignorer |
| AUTO-TACHES-EQUIPE | Chaque matin | Auto (tâche) | Traiter la tâche |
| AUTO-PLANNING | Toute date existante | Auto (affichage) | — |

## Dans LocMate
Paramètres › Relances et automatisations ; Équipe › Règles automatiques ; « À faire aujourd'hui » sur la Carte ; journal « Dernières actions automatiques ».
Fichiers : `maquette/src/store/store.ts` (`initialAutomations`, `workflows`, `automationLog`), `maquette/src/data/threads.ts`, `maquette/src/data/reminders.ts`, `maquette/src/lib/leaseTasks.ts`.
