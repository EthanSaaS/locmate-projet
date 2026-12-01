---
id: AUTO-QUITTANCES
titre: Générer la quittance dès qu'un loyer est entièrement payé
rubrique: 04-automatisations
statut: acquis
mis_a_jour: 2026-11-27
liens: [AUTO-RAPPROCHEMENT-RELEVE, PROC-ENCAISSEMENT-LOYERS, DOC-QUITTANCE]
sources: [maquette/src/store/store.ts, maquette/src/lib/financeDocs.ts]
---

# Générer la quittance dès qu'un loyer est entièrement payé

> **En bref** : quand une échéance est intégralement réglée, LocMate génère la quittance correspondante.

## Ce qu'il faut savoir
**Déclencheur.** Un règlement complet d'une échéance.

**Ce que LocMate fait.** Génère la quittance (période payée, montant reçu, date du paiement) et la rend disponible dans le compte du locataire.

**Garde-fou.** Pas de quittance tant que l'échéance n'est pas entièrement soldée : un paiement partiel n'en produit pas.

## Dans LocMate
Fiche compte du locataire (quittances) ; automatisation « Quittances automatiques » (Automatique, « À chaque règlement complet »).
Fichiers : `maquette/src/lib/financeDocs.ts` (`quittanceHtml`), `initialAutomations` dans `maquette/src/store/store.ts`.
