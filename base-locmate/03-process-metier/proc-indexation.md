---
id: PROC-INDEXATION
titre: Réviser un loyer chaque année (indexation)
rubrique: 03-process-metier
statut: à trancher
mis_a_jour: 2026-11-27
liens: [PROC-INDEXATION-CALCUL, AUTO-INDEXATION, PROC-APPEL-LOYERS, DROIT-INDEXATION-CADRE]
sources: [LocMate - Indexation/LISEZ-MOI.txt, LocMate - Indexation/textes-des-ecrans.txt, LocMate - Indexation des loyers.pdf (26/11/2026), maquette/src/lib/leaseTasks.ts, maquette/src/ui/LeaseTasks.tsx, mémoire feedback-mvp-telecharger]
---

# Réviser un loyer chaque année (indexation)

> **En bref** : la révision apparaît seule dans « À faire » un mois avant sa date, déjà calculée. Une personne vérifie le calcul et valide d'un clic, ou l'écarte avec un motif. Tant que ce n'est pas fait, l'avis d'échéance de la période reste bloqué.

## Ce qu'il faut savoir
L'indexation (ou révision) ajuste le loyer selon un indice publié, à la date prévue au bail. Indices suivis : ICC (coût de la construction) et IRL (référence des loyers).

La clause se saisit sur le bail : l'indice, le trimestre et la valeur de base, la date de la première révision, la fréquence, un plancher ou un plafond éventuel, « à la hausse seulement » ou non.

La fenêtre « Indexation à appliquer » montre tout le calcul : les deux indices avec leur trimestre et leur source, la formule écrite en clair, l'avis déjà émis qui sera redessiné, le courrier au locataire déjà rédigé.

À la validation : le loyer du bail change, les avis sont redessinés avec l'encadré « Révision annuelle du loyer », le rattrapage est calculé, le courrier est rangé dans la fiche du locataire.

Une révision appliquée garde sa trace (date d'effet, ancien et nouveau loyer, indices, qui a validé et quand). Elle n'est jamais recalculée, même si l'INSEE corrige l'indice. Elle ne se modifie plus que par un avenant avec motif.

Plusieurs révisions en retard : la plus ancienne d'abord.

## Chiffres, délais, cas
| Cas | Ce que l'agence doit faire |
|---|---|
| Hausse normale | Valider (« Valider et envoyer au locataire ») |
| Indice en baisse, pas de plancher | Cocher « L'indice baisse et le bail ne prévoit pas de plancher : je confirme la baisse du loyer. » |
| Bail en loi n° 1.235 | Cocher « J'ai vérifié le plafond légal : la hausse le respecte. » (hausse limitée par l'IPC, art. 20 ; LocMate ne le calcule pas) |
| Avis déjà envoyés à l'ancien loyer | Appeler le rappel sur l'avis suivant, ou ne pas l'appeler (motif obligatoire) |
| Indice pas encore paru | Révision due ; l'ancien loyer reste facturé jusqu'à la parution, puis rattrapage |
| Ne pas réviser | « Ne pas appliquer cette révision », motif obligatoire |

Qui applique : l'administrateur et le comptable. Le gestionnaire voit la tâche, sans les montants.

## Dans LocMate
Ligne « Indexations à appliquer · N » du panneau de la Carte, fenêtre « Indexation à appliquer », avis « Bloqué » puis avis avec encadré, clause sur le bail.
Maquette : `maquette/src/ui/LeaseTasks.tsx`, `maquette/src/lib/leaseTasks.ts` (`nextRevision`), action `applyIndexation` dans `maquette/src/store/store.ts`. Version complète : dossier `LocMate - Indexation/code/`.

## À trancher
- Maquette contre version complète : dans la maquette, l'agence saisit le nouvel indice et la tâche disparaît 14 jours après sa date ; dans LocMate, l'indice est lu à l'INSEE et la révision reste à traiter tant qu'elle ne l'est pas. Que montrer dans la maquette ?
- Les quatre cas absents de la maquette (rattrapage sur avis déjà envoyés, indice pas encore paru, plafond légal, « Ne pas appliquer ») : à y ajouter ou non.
- Pas de courrier au locataire (les deux éditions, depuis le 29/11/2026) : la révision figure sur l'avis d'échéance. L'agent la vérifie dans le panneau des avis du mois (proposition C), puis valide ou modifie les indices. Voir [PROC-APPEL-LOYERS](proc-appel-loyers.md).
