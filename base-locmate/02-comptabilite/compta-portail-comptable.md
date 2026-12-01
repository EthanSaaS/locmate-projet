---
id: COMPTA-PORTAIL-COMPTABLE
titre: Espace du cabinet comptable et dossier du commissaire aux comptes
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-EXPORTS-CABINET, COMPTA-JUSTIFICATION-MANDANT, PROD-OFFRES, PROD-MVP-PERIMETRE]
sources: [maquette/src/screens/AccountantPortal.tsx, maquette/src/screens/ComptaHub.tsx, maquette/src/data/accounting.ts, maquette/src/lib/financeDocs.ts, maquette/src/lib/access.ts, maquette/src/screens/FinanceLots.tsx]
---

# Espace du cabinet comptable et dossier du commissaire aux comptes

> **En bref** : l'agence peut inviter son cabinet par un lien sécurisé. Le comptable y récupère tout, seul, au format de son logiciel, en lecture et export uniquement.

## Ce qu'il faut savoir
**Invitation.** Depuis la section « Cabinet comptable », l'agence saisit le cabinet, le nom, l'e-mail et le logiciel. Un lien sécurisé est créé. Elle peut le révoquer à tout moment (« Accès désactivé · Demandez un nouveau lien à l'agence »).

**Ce que voit le comptable** : « Comptabilité mandant tenue par LocMate à partir des loyers, relevés bancaires et factures. » Fonds détenus pour compte de tiers, solde du dernier relevé, écritures, balance, grand livre, relevés bancaires et pièces. Un « pack complet » télécharge tout d'un coup.

**Lecture et export uniquement**, aucune modification possible. Chaque accès et chaque téléchargement sont tracés.

**Questions.** Le comptable pose ses questions dans l'espace ; l'agence y répond. Les questions ouvertes remontent dans ses actions du mois.

**Dossier pour le commissaire aux comptes** (CAC, contrôleur légal des comptes) : synthèse et concordance, justification du compte mandant, soldes des comptes de lots, dépôts détenus, encaissements rapprochés, factures et pièces, appels de fonds, attestation signée de l'agence.

## Chiffres, délais, cas
| Contrôle du dossier CAC | Conforme quand… |
|---|---|
| Écritures équilibrées (débit = crédit) | Toujours |
| Compte mandant justifié par la comptabilité (écart nul) | Écart à 0 € |
| Tous les mouvements bancaires affectés | Aucune ligne en alerte |
| Toutes les factures ont leur pièce justificative | Aucun PDF manquant |
| Aucun lot en solde négatif sans appel de fonds | Chaque découvert est appelé |
| Dépôts de garantie conservés sur le compte mandant | Solde bancaire ≥ total des dépôts |

## Dans LocMate
- Espace du cabinet (route `/comptable/:token`) : `maquette/src/screens/AccountantPortal.tsx`. Depuis le 23/10/2026, il n'est plus lié dans l'interface : l'agence passe par « Documents pour le comptable ».
- Section « Cabinet comptable » et « Questions du cabinet » : `CabinetSection` dans `maquette/src/screens/ComptaHub.tsx`.
- Types `AccountantAccess`, `AccountantQuestion` : `maquette/src/data/accounting.ts`.
- Dossier CAC : `cacDossierHtml` (`maquette/src/lib/financeDocs.ts`), contrôles dans `useAccountantDocs` (`maquette/src/screens/FinanceLots.tsx`).
- Droit `accountant_portal` : offre Connecter, rôles administrateur et comptable ; retiré de l'édition MVP (`MVP_OFF`, `maquette/src/lib/access.ts`).
