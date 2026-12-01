---
id: AUTO-RELANCES-LOYERS
titre: Relancer les loyers impayés selon les règles de l'agence
rubrique: 04-automatisations
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-RELANCES-IMPAYES, AUTO-DETECTION-RETARDS, AUTO-RELEVE-A-IMPORTER]
sources: [maquette/src/store/store.ts, maquette/src/lib/relances.ts, maquette/src/data/threads.ts, maquette/src/lib/templates.ts, maquette/src/lib/relanceDocs.ts]
---

# Relancer les loyers impayés selon les règles de l'agence

> **En bref** : LocMate envoie seul le rappel amiable (J+5) et prépare la relance formelle (J+15) et la mise en demeure (J+30), qui attendent une validation. Chaque relance part avec sa lettre et les avis impayés en PDF.

## Ce qu'il faut savoir
**Déclencheur.** Chaque jour (préparation à 07:20) : pour chaque locataire en retard, le délai du prochain niveau actif est atteint, compté depuis l'échéance impayée la plus ancienne.

**Ce que LocMate fait.** En mode Automatique (et canal application) : remplit le modèle de relance du niveau, envoie le message, joint la lettre et un avis par mois impayé, range les PDF dans les documents du locataire, relève le niveau de relance des échéances, note l'événement « LocMate · règle automatique ». En mode À valider : prépare le brouillon, proposé dans Messages et « À faire aujourd'hui ».

**Garde-fou.**
- Aucune relance si le locataire ne doit plus rien (« Relance non envoyée »).
- Aucune relance au-delà de la période couverte par les relevés importés.
- La relance formelle et la mise en demeure sont à valider par défaut ; la mise en demeure part par courrier recommandé, imprimé et posté hors de LocMate.
- Le texte reste modifiable avant chaque envoi manuel.

## Chiffres, délais, cas
| Niveau | Délai | Mode par défaut | Canal |
|---|---|---|---|
| Rappel amiable | J+5 | Automatique | Application |
| Relance formelle | J+15 | À valider | Application |
| Mise en demeure | J+30 | À valider | Courrier |

## Dans LocMate
Paramètres › Relances et automatisations (famille « Loyers ») ; automatisation « Préparation des relances » (À valider) ; Messages.
Fichiers : action `runAutoRelances` et `sendRelance` dans `maquette/src/store/store.ts`, `maquette/src/lib/relances.ts`, `maquette/src/data/threads.ts` (`relanceRules`).
