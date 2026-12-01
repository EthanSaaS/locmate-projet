---
id: AUTO-REVERSEMENTS
titre: Préparer les reversements aux propriétaires
rubrique: 04-automatisations
statut: acquis
mis_a_jour: 2026-11-27
liens: [AUTO-MOTEUR-RELEVE, AUTO-CALENDRIER-ALERTES, COMPTA-REVERSEMENTS]
sources: [maquette/src/store/store.ts, maquette/src/data/calendar.ts, maquette/src/domain/install.ts]
---

# Préparer les reversements aux propriétaires

> **En bref** : à la date prévue par le mandat, LocMate prépare le virement de chaque propriétaire (net du relevé). L'agence vérifie, approuve, puis fait les virements dans sa banque.

## Ce qu'il faut savoir
**Déclencheur.** Le jour de reversement (« Le 10 et le 20 du mois » dans la liste des automatisations ; 10 par défaut dans le calendrier du mois et sur un nouveau mandat).

**Ce que LocMate fait.** Calcule le net à reverser par propriétaire et prépare la liste des virements. Une fois les virements saisis par l'agence, il les met « en cours » ; le relevé suivant les confirme « virés ».

**Garde-fou.** Validation requise (mode À valider). LocMate n'exécute aucun virement. Les dépôts de garantie et les provisions de charges ne sont jamais reversés. Tant que les soldes de départ ne sont pas validés à l'installation, les reversements restent fermés.

## Chiffres, délais, cas
| Statut | Signification |
|---|---|
| À vérifier | Préparé par LocMate |
| Prêt | Approuvé par l'agence |
| En cours | Virement saisi dans la banque de l'agence |
| Viré | Confirmé par le relevé |

## Dans LocMate
Finances › Propriétaires › Reversements ; automatisation « Préparation des reversements » (À valider).
Fichiers : actions `approveReversements`, `transmitReversements` et `applyMatch` dans `maquette/src/store/store.ts`, `maquette/src/domain/install.ts` (`financeLocked`).
