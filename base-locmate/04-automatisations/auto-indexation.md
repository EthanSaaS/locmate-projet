---
id: AUTO-INDEXATION
titre: Lire les indices et préparer chaque révision de loyer
rubrique: 04-automatisations
statut: à trancher
mis_a_jour: 2026-11-27
liens: [PROC-INDEXATION, PROC-INDEXATION-CALCUL, AUTO-AVIS-ECHEANCE]
sources: [LocMate - Indexation des loyers.pdf (26/11/2026), LocMate - Indexation/textes-des-ecrans.txt, maquette/src/lib/leaseTasks.ts, maquette/src/ui/LeaseTasks.tsx, maquette/src/store/store.ts]
---

# Lire les indices et préparer chaque révision de loyer

> **En bref** : chaque jour, LocMate lit l'ICC et l'IRL à l'INSEE. Un mois avant chaque révision, il affiche le calcul complet, bloque l'avis d'échéance concerné, et attend qu'une personne valide.

## Ce qu'il faut savoir
**Déclencheur.** Lecture des indices chaque jour à 12 h 45, heure de Monaco (les indices paraissent à midi). Révision affichée un mois avant sa date anniversaire.

**Ce que LocMate fait.**
- Garde les indices tels que publiés, avec leur date, sans jamais les estimer.
- Repère chaque bail à réviser et calcule le nouveau loyer avec les deux indices et leur source.
- Bloque l'avis d'échéance de la période tant que la révision n'est pas appliquée.
- À la validation : met à jour le loyer, redessine les avis avec l'encadré « Révision annuelle du loyer », calcule le rattrapage, prépare le courrier au locataire.
- Garde la trace de chaque révision.

**Garde-fou.** Rien ne change sur un loyer sans un clic. Seuls l'administrateur et le comptable appliquent. Une baisse se confirme par une case à cocher ; un bail en loi n° 1.235 demande de confirmer le plafond légal. Si l'INSEE ne répond pas, l'agence saisit la valeur publiée et l'adresse où elle l'a lue ; le courrier le mentionne.

## Chiffres, délais, cas
| Situation | Message |
|---|---|
| Indice pas encore paru | « Indice du T2 2026 pas encore publié : la révision est due, le loyer en cours reste facturé jusqu'à sa parution. » |
| Valeur provisoire | La révision attend la valeur définitive |
| Série arrêtée par l'INSEE | Un indice de substitution est à décider avant toute révision |
| Lecture impossible | « saisissez la valeur publiée et l'adresse où vous l'avez lue » |

Sources lues : séries INSEE 000008630 (ICC) et 001515333 (IRL).

## Dans LocMate
Ligne « Indexations à appliquer · N » du panneau « À faire », fenêtre « Indexation à appliquer ».
Maquette : `maquette/src/ui/LeaseTasks.tsx` (indices saisis par l'agence), `applyIndexation` dans `maquette/src/store/store.ts`. Version complète : `LocMate - Indexation/code/locmate/indices-insee/` et `calcul/`.

## À trancher
- La maquette fait saisir le nouvel indice et retire la tâche 14 jours après la date ; LocMate lit l'INSEE et garde la révision tant qu'elle n'est pas traitée. Aligner la maquette ou non.
- Édition MVP : pas de courrier au locataire, la révision apparaît sur l'avis ; choix entre les propositions A, B et C du canvas.
