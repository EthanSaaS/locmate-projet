---
id: COMPTA-JUSTIFICATION-MANDANT
titre: Justifier le solde du compte mandant, poste par poste
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-FONDS-DE-TIERS, COMPTA-CONTROLES-MOIS, COMPTA-DEPOTS-GARANTIE, COMPTA-PAIEMENT-DECLARE]
sources: [maquette/src/lib/justify.ts, maquette/src/screens/Compta.tsx, maquette/src/screens/ComptaHub.tsx, maquette/src/lib/financeDocs.ts]
---

# Justifier le solde du compte mandant, poste par poste

> **En bref** : LocMate explique ce que la banque devrait détenir pour le compte des tiers, et le compare au solde du dernier relevé importé. L'écart doit être nul.

## Ce qu'il faut savoir
Le solde affiché est toujours le **solde réel du dernier relevé importé**. La justification explique ce qu'il contient. Une seule formule, utilisée partout.

**Solde attendu** = somme des postes ci-dessous. **Écart** = solde du relevé − solde attendu.

Le mois en cours n'est justifiable qu'une fois son relevé importé. Avant, aucun écart n'est calculé : « en attente du relevé d'octobre ».

Tout est recalculé à chaque import de relevé, facture ou paiement.

## Chiffres, délais, cas
| Poste | Détail affiché |
|---|---|
| Comptes des lots · à reverser aux propriétaires | Net dû, moins ce qui a déjà été viré ou transmis |
| Virements transmis, pas encore débités | En attente du prochain relevé |
| Dépôts de garantie détenus | Baux actifs ou en préavis, jamais reversés |
| Honoraires de gestion à virer à l'agence | La facture est créée au virement |
| Provisions sur charges | Pour la régularisation annuelle |
| Factures fournisseurs à payer | Réglées depuis le compte mandant |
| Mouvements à identifier | En alerte, sans écriture |
| Autres mouvements identifiés | Dépôts reçus, loyers payés d'avance, honoraires virés, frais bancaires, remboursements |
| Paiements déclarés, pas encore sur relevé | En moins : comptés chez le locataire, pas encore en banque |

## Dans LocMate
- Formule : `justify` dans `maquette/src/lib/justify.ts`.
- Carte « Justification du compte mandant » (statuts « Justifié », « Écart à expliquer », « En attente du relevé ») : `Tresorerie` dans `maquette/src/screens/Compta.tsx`.
- Contrôles « Solde bancaire rapproché » et « Compte mandant justifié » (Finances › Fin de mois › « Rapprochement bancaire ») : `maquette/src/screens/ComptaHub.tsx`.
- Document « État de rapprochement bancaire » : `reconciliationHtml` dans `maquette/src/lib/financeDocs.ts`.
