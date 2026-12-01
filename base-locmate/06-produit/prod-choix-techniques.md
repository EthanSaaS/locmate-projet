---
id: PROD-CHOIX-TECHNIQUES
titre: Les choix techniques de la maquette et du futur produit
rubrique: 06-produit
statut: à trancher
mis_a_jour: 2026-11-27
liens: [PROD-EDITIONS-BUILD, PROD-HEBERGEMENT, PROD-DROITS-OFFRE-ROLE, COMPTA-IMPORT-RELEVES]
sources: [maquette/package.json, maquette/README.md, maquette/src/lib/access.ts, memory/project-locmate.md, textes/LocMate_Specification_Creation_Bien_Bail.docx.txt]
---

# Les choix techniques de la maquette et du futur produit

> **En bref** : aujourd'hui, LocMate est une maquette front-end sans serveur. Les règles métier vivent dans une couche à part, testée, pour être reprises telles quelles par le futur produit.

## Ce qu'il faut savoir
**La maquette.** Vite, React, TypeScript, Tailwind v4, Motion (animations), Zustand (état), MapLibre (carte 3D), docx (export Word). Pas de serveur, pas de base de données, données 100 % fictives. Recharger la page remet la démo à zéro.

**Les règles hors de l'écran.** « Ne jamais enfouir une règle métier dans l'interface. » Les règles vivent dans `src/domain/` et `src/lib/`, avec des tests (`npm test`). Bien, bail, parties, échéancier, indexation, dépôt, documents, alertes et audit restent des objets séparés.

**La banque, version réaliste.** Monaco est hors du champ de la DSP2 (la directive européenne qui oblige les banques à ouvrir leurs données) ; en octobre 2026, un seul des 59 établissements de Monaco était accessible par un agrégateur. Donc :
| Version | Encaissements | Virements propriétaires |
|---|---|---|
| V1 | Import du relevé : CAMT.053, MT940 ou CSV | Préparés par LocMate, saisis par l'agence dans sa banque (fichier SEPA pain.001 prévu) |
| V2 | EBICS (échange direct avec la banque), banque par banque | — |

Aucun virement n'est exécuté par LocMate. Un paiement saisi à la main reste « déclaré » jusqu'au relevé.

**Sécurité des droits.** En production, les contrôles d'offre et de rôle doivent être appliqués côté serveur.

**Envois externes.** Tant qu'aucun service d'envoi n'est configuré, e-mails et SMS sont marqués « Simulation ».

**Simulations visibles.** OCR (lecture de documents), signature électronique et SEPA restent marqués comme démo.

**Versionnage.** La maquette est sous Git local (dossier `maquette/`), un commit par fonctionnalité. Ne jamais pousser sur un dépôt KYC.

## Dans LocMate
`maquette/package.json`, `maquette/src/domain/`, `maquette/src/lib/` (tests `*.test.ts`), `maquette/src/lib/access.ts` (commentaire sur le contrôle serveur).

## À trancher
- Disponibilité d'EBICS à vérifier auprès des banques des agences pilotes.
