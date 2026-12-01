---
id: PROC-ECHEANCIER-AU-JOUR-PRES
titre: L'échéancier au jour près (prorata, révision, changement de fréquence)
rubrique: 03-process-metier
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-APPEL-LOYERS, PROC-INDEXATION, COMPTA-CYCLE-LOYER]
sources: [maquette/src/domain/lease.ts, maquette/src/domain/lease.test.ts]
---

# L'échéancier au jour près (prorata, révision, changement de fréquence)

> **En bref** : LocMate découpe chaque période de paiement aux dates où quelque chose change (entrée, révision, changement de fréquence, fin de bail) et calcule chaque morceau au jour près. On n'arrondit jamais au début du mois ou du trimestre.

## Ce qu'il faut savoir
Les périodes suivent le calendrier civil : mois, trimestre, semestre ou année, selon la fréquence du bail.

Une entrée en cours de mois donne une première période partielle. Le montant est proportionnel aux jours occupés.

Une révision qui tombe au milieu d'une période coupe la période en deux : l'ancien loyer jusqu'à la veille, le nouveau ensuite.

Un changement de fréquence (par exemple paiement annuel temporaire, puis mensuel) prend effet à sa date.

Les frais en plus imputés au locataire s'ajoutent à la période où ils tombent.

## Chiffres, délais, cas
| Fréquence | Mois par période |
|---|---|
| Mensuelle | 1 |
| Trimestrielle | 3 |
| Semestrielle | 6 |
| Annuelle | 12 |

Calcul d'un morceau : montant mensuel × mois de la période × jours du morceau ÷ jours de la période. Arrondi au centime.

Dates en UTC, pour éviter les décalages d'heure d'été. Ajouter un mois au 31 donne le dernier jour du mois suivant.

## Dans LocMate
Échéancier du bail (fiche du bien › Règles du bail), avis d'échéance.
Fichier : `maquette/src/domain/lease.ts` (`generateSchedule`, `periodBounds`, `addMonths`), tests `maquette/src/domain/lease.test.ts`.
