---
id: PROC-RELANCES-IMPAYES
titre: Relancer un loyer impayé en trois niveaux
rubrique: 03-process-metier
statut: acquis
mis_a_jour: 2026-11-27
liens: [AUTO-RELANCES-LOYERS, AUTO-DETECTION-RETARDS, AUTO-RELEVE-A-IMPORTER, DOC-RELANCES, PROC-ENCAISSEMENT-LOYERS]
sources: [maquette/src/data/threads.ts, maquette/src/lib/relances.ts, maquette/src/lib/relanceDocs.ts, maquette/src/lib/templates.ts, maquette/src/store/store.ts]
---

# Relancer un loyer impayé en trois niveaux

> **En bref** : un loyer non réglé est relancé en trois temps : rappel amiable à J+5, relance formelle à J+15, mise en demeure à J+30 par courrier recommandé. Chaque relance part avec la lettre en PDF et l'avis de chaque mois impayé.

## Ce qu'il faut savoir
Le compte à rebours part de l'échéance impayée la plus ancienne du locataire. Le niveau suivant est le premier niveau actif au-dessus de celui déjà atteint.

Pas de relance tant que le relevé bancaire qui couvre la date n'est pas importé. Un loyer peut avoir été payé sans que l'agence le sache encore.

Pas de relance si le locataire ne doit plus rien : LocMate refuse avec « Relance non envoyée : ce locataire est à jour ».

Pas de relance non plus quand un paiement au mois a été accepté sur un avis trimestriel, ou quand un paiement hors rythme attend la décision du gestionnaire.

La lettre liste chaque période : appelé, réglé, reste dû, et le total restant dû. Elle rappelle l'IBAN du compte mandant et la référence du bail.

La mise en demeure n'est valable qu'envoyée par lettre recommandée avec accusé de réception : le PDF est à imprimer et à poster, hors de LocMate.

## Chiffres, délais, cas
| Niveau | Délai | Libellé | Canal | Mode par défaut |
|---|---|---|---|---|
| 1 | J+5 | Rappel amiable | Application / e-mail | Automatique |
| 2 | J+15 | Relance formelle | Application / e-mail | À valider |
| 3 | J+30 | Mise en demeure | Courrier recommandé | À valider |

La relance formelle et la mise en demeure fixent une date limite à +8 jours. Délais, mode et activation se règlent par niveau.

## Dans LocMate
Messages (bandeau des relances dues, cartes de relance modifiables), fenêtre d'envoi de relance, Finances › Loyers (retards et relances), fiche compte du locataire (« Relancer »), Paramètres › Relances et automatisations.
Fichiers : `maquette/src/lib/relances.ts` (`relanceState`), `maquette/src/lib/relanceDocs.ts`, `maquette/src/data/threads.ts` (`relanceRules`), actions `sendRelance` et `runAutoRelances` dans `maquette/src/store/store.ts`.
