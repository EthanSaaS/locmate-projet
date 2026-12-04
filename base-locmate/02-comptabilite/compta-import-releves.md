---
id: COMPTA-IMPORT-RELEVES
titre: Tout part du relevé bancaire déposé par l'agence
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-12-04
liens: [COMPTA-FONDS-DE-TIERS, COMPTA-RAPPROCHEMENT, COMPTA-PAIEMENT-DECLARE, COMPTA-CONTROLES-MOIS]
sources: [maquette/src/data/accounting.ts, maquette/src/lib/reconcile.ts, maquette/src/lib/statements.ts, maquette/src/ui/BankImport.tsx]
---

# Tout part du relevé bancaire déposé par l'agence

> **En bref** : LocMate n'a aucune connexion bancaire. L'agence télécharge le relevé du compte mandant dans sa banque et le dépose ; LocMate lit les opérations, écarte les doublons et reconnaît les paiements.

## Ce qu'il faut savoir
Monaco est hors du champ de la DSP2, la directive européenne qui oblige les banques à ouvrir leurs données. Les agrégateurs bancaires couvrent très mal la place. La V1 repose donc sur l'import du relevé.

**Formats acceptés** : PDF bancaire et CSV, seulement (décidé le 04/12/2026 : Excel et PDF scanné retirés).

**Doublons.** Chaque ligne reçoit une empreinte : date + montant + libellé normalisé (sans accents, ponctuation ni majuscules). Une ligne déjà vue n'est jamais ajoutée deux fois, même si deux relevés se chevauchent.

**Contrôle du solde final.** À chaque import, LocMate vérifie que le solde final lu sur le relevé est égal au dernier solde connu plus les opérations nouvelles. S'ils concordent, le relevé a été lu en entier : « Relevé lu en entier : solde final de … €, il concorde avec le solde calculé par LocMate ». Sinon, l'écart est affiché en rouge (« une opération manque peut-être ») (décidé le 04/12/2026).

**Après l'import, un résumé court.** Le résultat reste minimaliste, pour que l'agence voie que tout est fait et qu'il ne lui reste qu'à vérifier : solde final, opérations identifiées et comptabilisées, à vérifier, non identifiées, doublons, et le bouton « Voir ce qui reste à vérifier ». Un lien « Voir les N opérations lues » déplie, sur demande, l'aperçu ligne par ligne : ce que LocMate a trouvé, et le statut (identifiée, partiellement identifiée, non identifiée, doublon). Le même aperçu est montré avant de confirmer l'import d'un fichier (décidé le 04/12/2026).

**Continuité.** Les relevés doivent se suivre sans trou. Une période manquante est signalée.

**Rythme.** L'agence choisit d'importer chaque jour, chaque semaine ou chaque mois. LocMate en déduit la date du prochain relevé attendu. Il ne conclut jamais à un impayé tant que le relevé couvrant la date n'a pas été importé.

## Chiffres, délais, cas
| Rythme choisi | Prochain relevé attendu |
|---|---|
| Chaque jour | 1 jour après la fin du dernier relevé |
| Chaque semaine | 7 jours après |
| Chaque mois | 31 jours après |

## Dans LocMate
- Bouton « Importer un relevé » → fenêtre « Importer un relevé bancaire » (« Téléchargez le relevé depuis votre banque, puis déposez-le ici… ») : `maquette/src/ui/BankImport.tsx`.
- Solde final et aperçu replié : `balanceGap` (store, `commitStatement` / `importPendingStatement`), `OpsDetail` dans `maquette/src/ui/BankImport.tsx`. Canvas : « LocMate · Import du relevé : le détail des opérations ».
- Message si déjà importé : « Ce relevé a déjà été importé : toutes ses opérations existent. Rien ne sera ajouté. »
- Formats et empreinte : `FORMAT_LABEL`, `fingerprint` dans `maquette/src/data/accounting.ts`.
- Rythme : `statementCoverage` dans `maquette/src/lib/statements.ts`.

## À trancher
- Connexion directe aux banques (EBICS, protocole d'échange bancaire) prévue en V2, banque par banque : disponibilité à vérifier auprès des banques des agences pilotes.
