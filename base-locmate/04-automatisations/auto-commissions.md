---
id: AUTO-COMMISSIONS
titre: Calculer les honoraires de gestion à chaque encaissement
rubrique: 04-automatisations
statut: acquis
mis_a_jour: 2026-11-27
liens: [AUTO-MOTEUR-RELEVE, AUTO-REVERSEMENTS, COMPTA-HONORAIRES-GESTION]
sources: [maquette/src/store/store.ts, maquette/src/screens/Moteur.tsx, maquette/src/lib/finance.ts]
---

# Calculer les honoraires de gestion à chaque encaissement

> **En bref** : à chaque loyer encaissé, LocMate applique les règles du mandat du propriétaire (taux, base, plafond, frais) pour calculer les honoraires de l'agence.

## Ce qu'il faut savoir
**Déclencheur.** Chaque encaissement.

**Ce que LocMate fait.** Applique le taux du mandat à sa base (par exemple « Loyer hors charges encaissé »), ajoute les frais prévus, respecte le plafond par lot et par mois s'il existe. Le résultat alimente le relevé du propriétaire et les revenus de l'agence.

**Garde-fou.** Le contrôle « Plafond du mandat respecté » vérifie qu'aucune commission ne dépasse le plafond. Le virement des honoraires (compte mandant vers compte agence) est saisi par l'agence dans sa banque, puis confirmé par le relevé.

## Dans LocMate
Finances › Relevés propriétaires (cascade « Encaissé → Honoraires → … »), Revenus de l'agence ; automatisation « Calcul des commissions » (Automatique, « À chaque encaissement »).
Fichiers : `maquette/src/lib/finance.ts` (`ownerStatement`), `maquette/src/screens/Moteur.tsx`, action `transmitFees` dans `maquette/src/store/store.ts`.
