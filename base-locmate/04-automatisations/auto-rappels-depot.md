---
id: AUTO-RAPPELS-DEPOT
titre: Préparer le décompte du dépôt et rappeler la date limite
rubrique: 04-automatisations
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-RESTITUTION-DEPOT, AUTO-EDL-SUITES]
sources: [maquette/src/lib/deposits.ts, maquette/src/data/reminders.ts, maquette/src/ui/Deposit.tsx, maquette/src/lib/planning.ts]
---

# Préparer le décompte du dépôt et rappeler la date limite

> **En bref** : à la sortie du locataire, LocMate prépare le décompte du dépôt de garantie avec les retenues proposées, fixe la date limite de restitution et rappelle l'agence 15 jours puis 3 jours avant.

## Ce qu'il faut savoir
**Déclencheur.** La sortie du locataire (bail terminé, dépôt non restitué).

**Ce que LocMate fait.**
- Calcule la date limite : deux mois après la remise des clés.
- Propose les retenues : loyers et charges restant dus (montant exact), chaque dégradation de l'état des lieux de sortie (à chiffrer).
- Rappelle l'agence à J+45 et J+57 ; inscrit la date limite au Planning.
- À l'envoi du décompte, informe le locataire et prévient le propriétaire.

**Garde-fou.** Les retenues sont proposées, jamais appliquées sans l'agent : il les chiffre, les retire ou en ajoute. Une dégradation non chiffrée est signalée. LocMate n'exécute pas la restitution : l'agence fait le virement, le relevé le confirme.

## Chiffres, délais, cas
| Moment | Rappel | Destinataire | Mode |
|---|---|---|---|
| À la sortie | Préparer le décompte | Agence | Automatique |
| J+45 | Date limite dans 15 jours | Agence | Automatique |
| J+57 | Date limite dans 3 jours | Agence | Automatique |
| À l'envoi | Locataire informé | Locataire | Automatique |

## Dans LocMate
Finances › Loyers › Dépôts de garantie ; Paramètres › Relances et automatisations (famille « Restitution des dépôts de garantie ») ; Planning.
Fichiers : `maquette/src/lib/deposits.ts`, `maquette/src/data/reminders.ts`, `maquette/src/ui/Deposit.tsx`.
