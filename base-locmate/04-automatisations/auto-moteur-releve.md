---
id: AUTO-MOTEUR-RELEVE
titre: Le moteur de calcul du relevé propriétaire et ses contrôles
rubrique: 04-automatisations
statut: acquis
mis_a_jour: 2026-11-27
liens: [AUTO-COMMISSIONS, AUTO-REVERSEMENTS, AUTO-COMPTES-RENDUS-GESTION, COMPTA-RELEVES-PROPRIETAIRES]
sources: [maquette/src/screens/Moteur.tsx, maquette/src/lib/finance.ts]
---

# Le moteur de calcul du relevé propriétaire et ses contrôles

> **En bref** : chaque montant du relevé propriétaire est reconstitué à partir de ses entrées (échéances, règlements, mandat, factures, corrections). Mêmes entrées, même résultat, même empreinte. Six contrôles tournent seuls à chaque calcul.

## Ce qu'il faut savoir
**Déclencheur.** L'ouverture ou le recalcul d'un relevé (nouvelle entrée, correction).

**Ce que LocMate fait.** Calcule la cascade de l'encaissé au net : Encaissé, Honoraires, Frais du mandat, Dépenses, Charges conservées, Report et corrections. Chaque marche porte sa formule et sa source. Calcule une empreinte du relevé.

**Garde-fou.** On ne modifie pas un montant : on passe une écriture corrective avec motif, ou on la contre-passe (motif d'au moins 5 caractères). Une correction sur une période clôturée va sur la période suivante. Le solde d'ouverture repris doit être contrôlé par un humain.

## Chiffres, délais, cas
| Contrôle automatique | Ce qu'il vérifie |
|---|---|
| Le net se reconstitue | Lots + report + régularisations = net |
| Encaissements = règlements rapprochés | Montant du relevé = montant en banque |
| Plafond du mandat respecté | Aucune commission au-dessus du plafond par lot et par mois |
| Charges hors reversement | Provisions de charges conservées sur le compte de charges |
| Dépôts de garantie exclus | Dépôts détenus, jamais reversés |
| Solde d'ouverture contrôlé | Solde repris vérifié par l'agence |

## Dans LocMate
Finances › Relevés propriétaires (sous-onglets Relevé détaillé, Par bien, Contrôles, Corrections, Mandat).
Fichiers : `maquette/src/screens/Moteur.tsx`, `maquette/src/lib/finance.ts` (`ownerStatement`, `fingerprint`).
