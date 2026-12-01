---
id: PROC-ECHEANCE-BAIL
titre: Décider avant l'échéance du bail (renouveler, congé, reconduction)
rubrique: 03-process-metier
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-VIE-DU-BAIL, AUTO-ALERTES-BAIL, PROC-SORTIE-LOCATAIRE, DROIT-TABLEAU-DES-DELAIS]
sources: [maquette/src/lib/leaseTasks.ts, maquette/src/ui/LeaseTasks.tsx, maquette/src/domain/lease.ts]
---

# Décider avant l'échéance du bail (renouveler, congé, reconduction)

> **En bref** : un mois avant la date limite d'envoi du préavis, LocMate demande « Que faire de ce bail ? ». Trois réponses : renouveler, donner congé ou laisser se reconduire. Sans décision à temps, le bail se reconduit tacitement.

## Ce qu'il faut savoir
La date limite d'envoi du préavis = fin du bail moins la durée du préavis. On retient le plus long des deux préavis (locataire ou propriétaire).

L'alerte apparaît un mois avant cette date limite (délai réglable par bail). Pour un préavis de 3 mois, cela fait M-4.

La tâche reste affichée jusqu'à la fin du bail. Une fois la date limite passée, elle passe en retard : « date limite du préavis dépassée de N jours : sans accord, le bail se reconduit tacitement ».

## Chiffres, délais, cas
| Choix | Ce que fait LocMate |
|---|---|
| Renouveler le bail | Ouvre le renouvellement, déjà prérempli à partir du contrat |
| Donner congé | Note la décision ; la lettre recommandée avec accusé de réception est à envoyer hors de LocMate |
| Laisser se reconduire | Note « Reconduction tacite » ; le bail se renouvelle aux mêmes conditions |

## Dans LocMate
Panneau « Bail à échéance » depuis « À faire aujourd'hui ».
Fichiers : `maquette/src/ui/LeaseTasks.tsx` (composant `Echeance`), `maquette/src/domain/lease.ts` (`noticeDates`), `maquette/src/lib/leaseTasks.ts`.
