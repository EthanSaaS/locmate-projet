---
id: PROC-APPELS-DE-FONDS
titre: Demander des fonds au propriétaire (appel de fonds)
rubrique: 03-process-metier
statut: acquis
mis_a_jour: 2026-11-27
liens: [AUTO-APPEL-FONDS, AUTO-RELANCES-APPELS-FONDS, COMPTA-FONDS-DE-TIERS]
sources: [maquette/src/store/store.ts, maquette/src/data/reminders.ts, maquette/src/lib/templates.ts]
---

# Demander des fonds au propriétaire (appel de fonds)

> **En bref** : quand une facture d'un bien dépasse ce que son compte peut payer, LocMate prépare un appel de fonds au propriétaire. L'agence le valide et l'envoie avec sa lettre en PDF ; le règlement est reconnu au relevé bancaire.

## Ce qu'il faut savoir
Deux cas créent un appel de fonds : le solde du bien ne couvre pas la facture (« fonds insuffisants »), ou l'agence a avancé la somme (« avance agence »).

Une facture commune de l'immeuble est répartie sur les lots (tantièmes, surface ou parts égales). Un appel est préparé pour chaque lot dont le solde ne couvre pas sa part.

Un appel préparé est « à valider ». Il n'est jamais envoyé sans validation.

À l'envoi, la lettre est rangée dans les documents du propriétaire et jointe à son message. Le texte vient du modèle « Appel de fonds » (référence, montant, motif, bien).

Quand le virement du propriétaire apparaît au relevé, l'appel passe « réglé ».

## Chiffres, délais, cas
| Moment | Relance | Mode par défaut |
|---|---|---|
| J+10 après l'envoi | Rappel de l'appel de fonds | Automatique |
| J+20 après l'envoi | Seconde relance | À valider |

Référence : AF-période-numéro (ex. AF-2026-10-001).

## Dans LocMate
Finances (raccourci « Appels de fonds »), Opérations › Factures.
Fichiers : actions `addInvoice`, `sendFundCalls`, `cancelFundCall` et fonction `addSplitInvoice` dans `maquette/src/store/store.ts`, `maquette/src/data/reminders.ts`.
