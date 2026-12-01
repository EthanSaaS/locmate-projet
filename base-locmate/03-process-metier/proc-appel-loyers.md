---
id: PROC-APPEL-LOYERS
titre: Appeler les loyers avec les avis d'échéance
rubrique: 03-process-metier
statut: acquis
mis_a_jour: 2026-11-27
liens: [AUTO-AVIS-ECHEANCE, PROC-ECHEANCIER-AU-JOUR-PRES, PROC-CALENDRIER-DU-MOIS, PROC-INDEXATION, DOC-AVIS-ECHEANCE]
sources: [maquette/src/lib/leaseTasks.ts, maquette/src/ui/LeaseTasks.tsx, maquette/src/data/calendar.ts, maquette/src/lib/templates.ts, mémoire feedback-mvp-telecharger (2026-11-27)]
---

# Appeler les loyers avec les avis d'échéance

> **En bref** : chaque mois, l'agence émet un avis d'échéance par bail pour la période suivante. LocMate les prépare au jour près et contrôle chacun ; l'agent vérifie, puis les télécharge (MVP) ou les envoie.

## Ce qu'il faut savoir
Un avis d'échéance dit au locataire combien payer, pour quelle période et comment (IBAN du compte mandant, référence du bail).

LocMate contrôle chaque avis avant l'envoi : montant prévu au bail, prorata, indexation, contact du locataire. Chaque ligne reçoit un état : bon, à vérifier ou bloqué.

Un avis est **bloqué** quand une indexation non appliquée tombe avant ou pendant sa période : il ne peut pas partir à l'ancien loyer.

Le premier avis après une révision reprend le détail : ancien loyer, indices, nouveau loyer. Les suivants appellent le nouveau loyer.

Les avis du mois suivent la proposition C (décidée le 29/11/2026), dans les deux éditions : une seule ligne « Avis d'échéance de novembre · 111 » dans À faire, un panneau en deux temps.
1. Vérifier les révisions de loyer calculées par LocMate : voir l'avis, modifier les indices, valider (une par une ou toutes). Une révision validée s'applique au bail sans courrier et reste annulable tant que son avis n'est pas téléchargé.
2. Télécharger les avis : un PDF par avis, au nom du locataire et du lot (« Elise Girard · Le Port Lumière 7A.pdf »), ou tous d'un coup dans un dossier « Avis de novembre 2026.zip ». Jamais un seul PDF groupé : chaque avis part séparément.
Calendrier : tout part du jour d'envoi des avis réglé par l'agence (Paramètres › Calendrier du mois, « le X du mois »).
- De X − 7 à X − 1 : une ligne « Révisions de loyer à vérifier · n » dans À faire. Elle ouvre un panneau avec les révisions seules ; l'agent peut les valider tout de suite. Sinon la ligne reste toute la semaine.
- À partir du jour X : la ligne « Avis d'échéance de … » remplace celle des révisions ; les révisions encore à valider sont en tête du panneau des avis.
- Les avis sont prêts au plus tard le jour X, même si le délai d'apparition réglé est plus court.
Rien n'est envoyé depuis LocMate : l'agence transmet chaque avis. Une fois tous les avis téléchargés, fermer le panneau termine la tâche du mois.

## Chiffres, délais, cas
| Réglage | Valeur par défaut |
|---|---|
| Jour d'envoi des avis du mois suivant | Le 25 du mois |
| Apparition de la tâche avant la période | 20 jours (de 1 à 60) |

| Contrôle | Message affiché |
|---|---|
| Indexation à appliquer | « Indexation du … à appliquer avant l'envoi » (bloqué) |
| Prorata | « Prorata : période de N jours sur M » |
| Loyer ou charges différents du bail | « Loyer de … au lieu de … prévus au bail » |
| Pas d'e-mail du locataire | « l'avis est à envoyer par courrier » |

Le texte d'accompagnement vient du modèle « Avis d'échéance » de l'agence, variables remplies pour chaque locataire.

## Dans LocMate
Panneau « Avis d'échéance à envoyer » depuis « À faire aujourd'hui » ; Finances › Loyers › Échéances ; Paramètres › Calendrier du mois.
Fichiers : `maquette/src/ui/AvisDuMois.tsx` (panneau), `maquette/src/lib/avisPdf.ts` (PDF et .zip), `maquette/src/ui/LeaseTasks.tsx`, `maquette/src/lib/leaseTasks.ts` (`nextAvis`), `maquette/src/lib/financeDocs.ts` (`avisHtml`), action `sendAvis` dans `maquette/src/store/store.ts`.
