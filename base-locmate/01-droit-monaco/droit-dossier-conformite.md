---
id: DROIT-DOSSIER-CONFORMITE
titre: Le dossier de conformité d'un bail, règle par règle
rubrique: 01-droit-monaco
statut: acquis
mis_a_jour: 2026-11-27
liens: [DROIT-TEXTES-DE-REFERENCE, DROIT-TABLEAU-DES-DELAIS, AUTO-ALERTES-BAIL]
sources: [maquette/src/data/legal.ts, LocMate_Specification_Creation_Bien_Bail.docx]
---

# Le dossier de conformité d'un bail, règle par règle

> **En bref** : pour chaque bail ou logement vacant hors secteur libre, LocMate liste les formalités légales à faire, calcule leur date limite à partir des dates du bail, vérifie seul les plafonds (dépôt, durée) et garde la preuve de chaque formalité.

## Ce qu'il faut savoir
Chaque règle du référentiel porte, si besoin :
- un **délai** compté à partir d'un événement (vacance, signature, début, fin, sortie, demande), avant ou après ;
- un **plafond** vérifié automatiquement (dépôt en mois de loyer, durée en mois) ;
- une **preuve** à joindre au dossier (accusé, bail visé, attestation…).

Les délais et plafonds sont des **paramètres** : l'agence peut les surcharger, avec journal. Ce ne sont pas des constantes.

Les formalités de vacance ne concernent que les lots libres ; celles du bail, les lots loués. Hausse et reprise n'apparaissent que pour un bail actif qui finit dans moins de 400 jours.

Certaines règles restent informatives et ne créent pas de tâche : champ d'application, visa, révision, indexation 887, résiliation 887, vente, preuve d'occupation, congé du locataire, quittance.

LocMate rappelle, il n'exécute pas : pour la Direction de l'Habitat, ce sont des rappels, jamais un envoi automatique. Une règle non validée ne bloque pas le bail.

## Chiffres, délais, cas
| Statut d'une ligne | Sens |
|---|---|
| fait | Formalité tracée (date, auteur, preuve) |
| à faire | Date limite pas encore passée |
| retard | Date limite dépassée |
| auto ok | Plafond vérifié et respecté (ex. « 3 mois de loyer (maximum 3) ») |
| auto ko | Plafond dépassé ou durée différente de celle attendue |

Ancres de calcul : vacance = date de libération du lot ; signature et début = début du bail ; fin = fin du bail ; sortie = fin du bail en préavis.

## Dans LocMate
- Règles, paramètres (`ruleValue`) et calcul de la liste (`checklist`) : `maquette/src/data/legal.ts`.
- Les baux anciens de la démonstration ont leurs formalités marquées faites par « Reprise LOCKimmo » (`seedStates`).
