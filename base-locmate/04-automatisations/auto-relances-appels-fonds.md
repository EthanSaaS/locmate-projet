---
id: AUTO-RELANCES-APPELS-FONDS
titre: Relancer un appel de fonds non réglé
rubrique: 04-automatisations
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-APPELS-DE-FONDS, AUTO-APPEL-FONDS]
sources: [maquette/src/data/reminders.ts, maquette/src/ui/RelanceSettings.tsx]
---

# Relancer un appel de fonds non réglé

> **En bref** : après l'envoi d'un appel de fonds, LocMate rappelle le propriétaire à J+10, puis prépare une seconde relance à J+20.

## Ce qu'il faut savoir
**Déclencheur.** 10 jours, puis 20 jours après l'envoi de l'appel, s'il n'est pas réglé.

**Ce que LocMate fait.** Envoie au propriétaire le « Rappel de l'appel de fonds » (automatique), puis prépare la « Seconde relance ».

**Garde-fou.** La seconde relance est à valider par défaut. L'appel passe « réglé » dès que le virement est rapproché au relevé.

## Chiffres, délais, cas
| Moment | Message | Destinataire | Mode |
|---|---|---|---|
| J+10 | Rappel de l'appel de fonds | Propriétaire | Automatique |
| J+20 | Seconde relance | Propriétaire | À valider |

## Dans LocMate
Paramètres › Relances et automatisations (famille « Appels de fonds aux propriétaires »).
Fichiers : `maquette/src/data/reminders.ts`, `maquette/src/ui/RelanceSettings.tsx`.
