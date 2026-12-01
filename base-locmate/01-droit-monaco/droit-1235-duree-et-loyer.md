---
id: DROIT-1235-DUREE-ET-LOYER
titre: Secteur protégé, bail de six ans et loyer encadré
rubrique: 01-droit-monaco
statut: acquis
mis_a_jour: 2026-11-27
liens: [DROIT-1235-BAIL-ET-DECLARATION, DROIT-INDEXATION-CADRE, DROIT-1235-CONGE-REPRISE]
sources: [maquette/src/data/legal.ts, maquette/src/screens/BailFlow.tsx, LocMate_Specification_Creation_Bien_Bail.docx]
---

# Secteur protégé, bail de six ans et loyer encadré

> **En bref** : en loi n° 1.235, le bail dure six ans et se renouvelle tacitement. Une hausse au renouvellement se notifie six mois avant l'échéance, plafonnée ; la révision annuelle n'existe que par une clause d'indexation plafonnée.

## Ce qu'il faut savoir
**Durée** (art. 11) : six ans, renouvellement tacite. LocMate vérifie automatiquement que le bail dure bien 72 mois.

**Hausse au renouvellement** (art. 11 et 19) : notifiée par lettre recommandée ou acte extrajudiciaire (acte d'huissier) avant l'échéance. Elle est plafonnée par rapport à l'indice de référence. En cas de désaccord, la **Commission arbitrale** est saisie.

**Révision annuelle** (art. 20) : possible seulement par une clause d'indexation, plafonnée à la variation de l'indice de référence.

L'indexation d'un bail 1.235 utilise l'indice Habitat, jamais l'ICC du secteur libre par défaut. Le fonctionnement exact de l'indice Habitat doit venir d'une source ou d'une saisie vérifiée, sans valeur inventée.

## Chiffres, délais, cas
| Règle | Valeur | Article |
|---|---|---|
| Durée du bail | 72 mois (6 ans), vérifiée automatiquement | art. 11 |
| Notification de hausse | 6 mois avant l'échéance du bail, par LRAR | art. 11 et 19 |
| Révision annuelle | Clause d'indexation, plafonnée à l'indice | art. 20 |

La notification de hausse n'apparaît dans le dossier de conformité que pour un bail actif qui finit dans moins de 400 jours.

## Dans LocMate
- Règles `r-duree`, `r-hausse`, `r-revision` : `maquette/src/data/legal.ts`.
- Mention dans la création du bail : « Indexation par l'indice Habitat, jamais l'ICC du secteur libre par défaut » : `maquette/src/screens/BailFlow.tsx`.
- Scénario d'acceptation de la spécification : un bien 1.235 affiche les étapes Habitat et n'utilise pas par défaut le moteur ICC du secteur libre.
