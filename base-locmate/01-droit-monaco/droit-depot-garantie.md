---
id: DROIT-DEPOT-GARANTIE
titre: Dépôt de garantie, plafond, réajustement et restitution
rubrique: 01-droit-monaco
statut: acquis
mis_a_jour: 2026-11-27
liens: [DOC-DECOMPTE-DEPOT, DOC-BAIL-CIM-CLAUSES-FINANCIERES, COMPTA-DEPOTS-GARANTIE, PROC-SORTIE-LOCATAIRE]
sources: [maquette/src/data/legal.ts, maquette/src/lib/deposits.ts, maquette/src/contracts/libre.ts, maquette/src/contracts/cim-2025/source.txt, LocMate_Specification_Creation_Bien_Bail.docx]
---

# Dépôt de garantie, plafond, réajustement et restitution

> **En bref** : le dépôt de garantie vaut trois mois de loyer. Il est restitué au plus tard deux mois après la remise des clés, moins les sommes justifiées. En loi n° 1.235, trois mois de loyer principal est un plafond légal ; en secteur libre, c'est la règle du bail CIM (loyer et charges), réajustée chaque année.

## Ce qu'il faut savoir
Le **dépôt de garantie** est une somme versée par le locataire à l'entrée pour garantir ses obligations. Il ne produit pas d'intérêts et ne constitue pas un loyer d'avance : il ne peut pas servir à payer le dernier loyer.

**Loi n° 1.235** (art. 21) : dépôt limité à trois mois de loyer principal. LocMate calcule automatiquement le nombre de mois du bail et signale un dépassement. Restitution dans les deux mois suivant la remise des clés.

**Secteur libre (bail CIM 2025)** : trois mois de loyer et charges, versés au bailleur ou à l'agence. Le dépôt est réajusté chaque année avec le loyer et les charges, « de manière à toujours représenter trois mois de loyers (et charges) ». Restitution « dans un délai maximal de deux mois après la remise des clefs », déduction faite des sommes dues (dégâts ou manquants de l'état des lieux de sortie, charges non soldées).

**Réajustement** : à chaque révision, LocMate calcule seulement le complément nécessaire : cible = nombre de mois × (loyer + charges retenues par le contrat) ; complément = cible nouvelle − dépôt déjà comptabilisé. Une exception manuelle (« hausse non appliquée », « reportée ») demande un motif. Tout l'historique est gardé, pour pouvoir l'expliquer après 20 ans.

**Retenues** : LocMate propose les retenues (loyers et charges dus, dégradations de l'état des lieux de sortie, régularisation des charges). Elles sont vérifiées et chiffrées par l'agent, jamais appliquées sans lui.

## Chiffres, délais, cas
| Cas | Montant | Restitution | Base |
|---|---|---|---|
| Loi n° 1.235 | 3 mois de loyer principal au maximum (contrôle automatique) | 2 mois après la remise des clés | loi art. 21 |
| Secteur libre, bail CIM | 3 mois de loyer et charges (paramètre « Dépôt de garantie proposé ») | 2 mois au plus après la remise des clés | bail CIM 2025 |
| Loi n° 887 et autres | Paramétrable | 2 mois, délai indicatif | — |

Un dépôt saisi qui ne correspond pas à trois mois de loyer et charges déclenche un avertissement, pas un blocage.

## Dans LocMate
- Règle `r-depot` (plafond et délai) : `maquette/src/data/legal.ts`.
- Dépôt suggéré et contrôle du bail : `suggestedDeposit` et `checkLease` dans `maquette/src/contracts/libre.ts`.
- Restitution, retenues, statuts « Décompte à envoyer », « Décompte envoyé · à restituer », « Restitué » et calcul de la date limite (`depositDeadline`) : `maquette/src/lib/deposits.ts`.
- Écran Argent › Loyers › « Dépôts de garantie » : `maquette/src/ui/Deposit.tsx`.
