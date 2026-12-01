---
id: AUTO-RAPPROCHEMENT-RELEVE
titre: Rapprocher le relevé bancaire importé
rubrique: 04-automatisations
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-ENCAISSEMENT-LOYERS, AUTO-QUITTANCES, AUTO-DETECTION-RETARDS, COMPTA-RAPPROCHEMENT]
sources: [maquette/src/store/store.ts, maquette/src/lib/reconcile.ts]
---

# Rapprocher le relevé bancaire importé

> **En bref** : à chaque relevé importé, LocMate associe les virements aux échéances, factures, appels de fonds et reversements ouverts. Ce qui est sûr est classé ; ce qui est douteux est soumis à l'agence.

## Ce qu'il faut savoir
**Déclencheur.** L'import d'un relevé du compte mandant.

**Ce que LocMate fait.** Pour chaque ligne, propose une affectation (référence, montant, émetteur, règles mémorisées). Une ligne validée met tout à jour en une fois : loyer imputé au mois le plus ancien ouvert, paiement déclaré confirmé, facture payée, appel de fonds réglé, reversement viré, honoraires confirmés. Signale les doublons.

**Garde-fou.** Une correspondance incertaine n'est jamais forcée. Trois états : « identifié » (correspondance unique et sans ambiguïté), « à vérifier » (proposition à confirmer), « non identifié ». Toute correction est tracée et l'effet précédent annulé.

## Dans LocMate
Finances › Opérations ; automatisation « Rapprochement à l'import du relevé » (Automatique, « À chaque import de relevé »).
Fichiers : `maquette/src/lib/reconcile.ts`, fonctions `applyMatch`, `revertMatch` et actions `commitStatement`, `resolveLine` dans `maquette/src/store/store.ts`.
