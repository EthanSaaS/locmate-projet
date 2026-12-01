---
id: COMPTA-APPELS-DE-FONDS
titre: Appels de fonds au propriétaire
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-FACTURES-FOURNISSEURS, COMPTA-COMPTE-DU-LOT, COMPTA-RAPPROCHEMENT, DOC-DOCUMENTS-PROPRIETAIRE]
sources: [maquette/src/data/accounting.ts, maquette/src/store/store.ts, maquette/src/lib/reconcile.ts, maquette/src/screens/FinanceLots.tsx]
---

# Appels de fonds au propriétaire

> **En bref** : quand une dépense d'un lot ne peut pas être couverte par son compte, LocMate prépare une demande d'argent au propriétaire. L'agence la valide et l'envoie ; le relevé montre le versement et règle l'appel.

## Ce qu'il faut savoir
Un **appel de fonds** demande au propriétaire de couvrir une dépense de son lot.

LocMate en prépare un dans trois cas :

| Motif | Montant demandé |
|---|---|
| Remboursement d'une avance de l'agence | Le TTC de la facture avancée |
| Solde du lot insuffisant pour régler la facture | La facture moins le disponible du lot |
| Provision pour travaux | Selon le chantier |

Le disponible tient compte des autres factures du lot encore à payer.

**Rien n'est envoyé sans l'agence.** « Préparés par LocMate à partir des factures : rien n'est envoyé sans vous. »

**Statuts** : À valider → Envoyé · en attente → Réglé (ou Annulé).

À l'envoi, une lettre PDF part avec la facture et est rangée dans les documents du propriétaire.

**Règlement.** Le versement du propriétaire est reconnu sur le relevé par la référence de l'appel (AF-AAAA-MM-NNN), ou par son nom et le montant. Un appel pas encore envoyé n'est jamais rapproché. Réglé, il crédite le compte du lot.

## Chiffres, délais, cas
| Cas (tests) | Résultat |
|---|---|
| « VIR SEPA SCI LES OLIVIERS AF-2026-10-001 », 512 € | Réglé automatiquement |
| « VIR SEPA OLIVIERS », 512 €, sans référence | Réglé (nom + montant) |
| Même virement, appel encore « À valider » | Non rapproché |

## Dans LocMate
- Finances › Loyers › « Appels de fonds » : `FundCallsView` dans `maquette/src/screens/FinanceLots.tsx`.
- Type `FundCall`, `FUND_REASON`, `FUND_CALL_STATUS` : `maquette/src/data/accounting.ts`.
- Préparation automatique à l'import d'une facture : `maquette/src/store/store.ts` ; rapprochement : `maquette/src/lib/reconcile.ts`.
- Contrôle du dossier CAC : « Aucun lot en solde négatif sans appel de fonds ».
