---
id: PROD-REPRISE-DONNEES
titre: Reprendre les données d'une agence
rubrique: 06-produit
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROD-INSTALLATION, PROD-REPRISE-DONNEES, COMPTA-FONDS-DE-TIERS]
sources: [Modèle de reprise LocMate.xlsx, maquette/src/screens/Reprise.tsx, maquette/src/screens/Import.tsx, memory/project-locmate.md]
---

# Reprendre les données d'une agence

> **En bref** : l'agence apporte ses fichiers tels quels ; LocMate les fait correspondre à son modèle. La reprise n'est validée que si les soldes de tiers égalent le relevé du compte mandant, à l'euro près.

## Ce qu'il faut savoir
**Le modèle de reprise** (`Modèle de reprise LocMate.xlsx`, version 1, octobre 2026) est le format d'arrivée de LocMate. L'agence n'est pas obligée de le remplir : elle peut importer ses propres fichiers ou les exports de son logiciel (LOCKimmo, Excel…).

**Règles du fichier** : une ligne = un élément ; pas de cellules fusionnées ni de totaux ; colonnes marquées * obligatoires ; des codes (propriétaire, immeuble, lot, locataire, bail) relient les onglets ; dates JJ/MM/AAAA ; montants en euros sans symbole.

**Ordre de reprise** : Propriétaires → Immeubles → Lots → Locataires → Baux en cours → Soldes à la date de bascule.

**Date de bascule.** Tous les soldes sont arrêtés à la même date, de préférence une fin de mois, juste après les reversements. Le relevé bancaire du compte mandant à cette date sert de contrôle.

**Contrôle bloquant.** Total des soldes de tiers − solde du relevé = 0,00 €. Sinon : « Écart à expliquer avant validation ».

**Non repris en données** : l'historique des écritures et les baux terminés (repris en PDF seulement).

**LocMate apprend les colonnes.** Il propose la correspondance, l'agence confirme, il s'en souvient pour les fichiers suivants. Ce qui ne passe pas arrive dans « À vérifier ».

## Chiffres, délais, cas
| Onglet | Contenu clé |
|---|---|
| 1 Propriétaires | Code, type, nom, adresse, IBAN, taux d'honoraires (% HT), date du mandat |
| 2 Immeubles | Code, nom, adresse, quartier, syndic |
| 3 Lots | Code, immeuble, étage, type, surface, usage, secteur, propriétaire, statut, TVA |
| 4 Locataires | Code, nom, naissance, contact, profession |
| 5 Baux en cours | Dates, loyer HC, provision sur charges, périodicité, dépôt (détenu par), indexation et indice |
| 6 Impayés | Une ligne par échéance non soldée (pas un total par locataire) |
| 7 Soldes propriétaires | Positif = l'agence doit cette somme |
| 8 Dépôts détenus | Bail par bail |
| 9 Factures à payer | Fournisseur, montant TTC, déjà payé, payée depuis |
| Contrôle | Soldes propriétaires + dépôts + factures + honoraires à prélever + provisions + virements non débités + mouvements en attente = relevé |

Anomalies typiques détectées : doublon de propriétaire, IBAN invalide, secteur absent, propriétaire introuvable, lot « loué » sans bail, bail sans date de fin, loyer différent du dernier avis.

## Dans LocMate
- Parcours actuel : étapes 3 à 6 de l'Installation (voir PROD-INSTALLATION).
- Ancien parcours « Reprise » en 6 étapes chronométrées (Cadrage 10 min, Propriétaires 15, Immeubles et lots 20, Locataires et baux 30, Soldes à la bascule 20, Vérification finale 10) : `maquette/src/screens/Reprise.tsx`, toujours à `/reprise`.
- Paramètres › Données › « Importer vos données depuis LOCKimmo ».
