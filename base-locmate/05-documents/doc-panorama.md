---
id: DOC-PANORAMA
titre: Tous les documents que LocMate produit, qui les reçoit
rubrique: 05-documents
statut: acquis
mis_a_jour: 2026-11-27
liens: [DOC-MOTEUR-MODELES, DOC-MISE-EN-PAGE, DOC-BAIL-CIM-2025, DOC-AVIS-ECHEANCE, DOC-QUITTANCE, DOC-ETAT-DES-LIEUX]
sources: [maquette/src/contracts, maquette/src/lib/financeDocs.ts, maquette/src/lib/edlDoc.ts, maquette/src/lib/relanceDocs.ts]
---

# Tous les documents que LocMate produit, qui les reçoit

> **En bref** : LocMate génère ses documents à partir des données déjà saisies : mandat, engagement, bail, état des lieux, avis d'échéance, quittance, relances, décompte du dépôt et documents du propriétaire. Une fiche par document dans cette rubrique.

## Chiffres, délais, cas
| Document | Moment | Signé par / reçu par | Fiche |
|---|---|---|---|
| Mandat de gestion ou de location | Prise en gestion d'un bien | Mandant (propriétaire) et mandataire (agence) | DOC-MANDAT |
| Engagement de location | Après le choix du candidat, avant le bail | Candidat locataire (et bailleur dans la maquette) | DOC-ENGAGEMENT-LOCATION |
| Bail CIM 2025 (secteur libre) | Étape « Bail » du parcours locatif | Bailleur ou son représentant, preneur(s) | DOC-BAIL-CIM-2025 |
| Bail provisoire (1.235, 887, bureau) | Idem | Idem | DOC-BAIL-PROVISOIRE |
| État des lieux d'entrée / de sortie | Remise et restitution des clés | Agence pour le bailleur, locataire | DOC-ETAT-DES-LIEUX |
| Avis d'échéance | Avant chaque période de loyer | Locataire | DOC-AVIS-ECHEANCE |
| Quittance de loyer | Après paiement total d'une échéance | Locataire (« Pour le propriétaire ») | DOC-QUITTANCE |
| Relance et mise en demeure | Retard de paiement | Locataire | DOC-RELANCES |
| Relevé de compte locataire | À la demande | Locataire | DOC-QUITTANCE |
| Décompte du dépôt de garantie | Après la sortie | Locataire (à sa nouvelle adresse), propriétaire | DOC-DECOMPTE-DEPOT |
| Relevé de gestion, appel de fonds, facture d'honoraires, récapitulatif annuel | Chaque mois, trimestre, année | Propriétaire | DOC-DOCUMENTS-PROPRIETAIRE |

Règle commune : les données sont saisies une fois et reprises partout ; un champ manquant reste visible (« à compléter ») plutôt que d'être inventé.

## Dans LocMate
- Contrats (bail, engagement, mandat) : `maquette/src/contracts/`.
- Documents financiers : `maquette/src/lib/financeDocs.ts` ; relances : `maquette/src/lib/relanceDocs.ts` ; état des lieux : `maquette/src/lib/edlDoc.ts`.
