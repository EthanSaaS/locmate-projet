---
id: COMPTA-CONTROLES-MOIS
titre: Les contrôles du mois (rapprochement du mois)
rubrique: 02-comptabilite
statut: acquis
mis_a_jour: 2026-11-27
liens: [COMPTA-JUSTIFICATION-MANDANT, COMPTA-CLOTURE, COMPTA-RAPPROCHEMENT, COMPTA-TVA-DECLARATION]
sources: [maquette/src/screens/ComptaHub.tsx, maquette/src/data/accounting.ts, maquette/src/screens/FinanceHome.tsx]
---

# Les contrôles du mois (rapprochement du mois)

> **En bref** : chaque mois, LocMate vérifie que tout ce que les locataires devaient est arrivé et que tout ce qui est dû aux propriétaires est reversé. Rien ne bloque : ce qui manque reste en alerte le mois suivant.

## Ce qu'il faut savoir
Ce n'est **pas** un rapprochement bancaire : c'est un contrôle des comptes de tiers. Le rapprochement bancaire a son propre onglet.

Chaque contrôle a un statut : À faire, À vérifier, Validé, Bloquant. Beaucoup se valident seuls (« Validé automatiquement · déjà contrôlé dans le parcours métier »). Les autres se valident à la main, avec une justification conservée dans l'historique.

**Rien ne bloque.** Un point bloquant est ramené à « À vérifier », sauf des écritures déséquilibrées. Le mois peut être validé avec des points ouverts : « Les éléments non lettrés restent ouverts, en alerte, et seront lettrés au relevé suivant. » Décision validée par le cabinet le 23/11/2026 (pas de clôture figée).

## Chiffres, délais, cas
| Contrôle | Vert quand… |
|---|---|
| Relevés bancaires de la période importés | Pas de trou, mois couvert |
| Loyers du mois reçus | Tous les loyers échus du mois sont arrivés |
| Loyers des mois précédents suivis | Aucun ancien loyer en attente |
| Mouvements du relevé identifiés | Aucun non identifié ni à vérifier |
| Reversements aux propriétaires | Tous faits, aucun compte débiteur ou bloqué |
| Honoraires de gestion du mois | Facture = virement, vu sur le relevé |
| Factures saisies suivies | Aucune échue, à vérifier ou sans justificatif |
| Opérations saisies à la main | Paiements déclarés et appels de fonds confirmés par relevé |
| Opérations inhabituelles examinées | Aucun mouvement ≥ 10 000 € hors loyers et reversements |
| TVA contrôlée et validée | TVA de l'agence validée, montant inchangé depuis |
| Écritures équilibrées | Débit = crédit (seul contrôle vraiment bloquant) |

Onglet « Rapprochement bancaire » : « Solde bancaire rapproché » (relevé = comptabilité) et « Compte mandant justifié ».

## Dans LocMate
- Finances › Fin de mois › « Rapprochement du mois » (« N contrôles sur 11 validés ») : `useControls` et `Controles` dans `maquette/src/screens/ComptaHub.tsx`.
- Validations : type `ReviewValidation` dans `maquette/src/data/accounting.ts`.
- Accueil Finances : « Rien ne bloque : ce qui reste ouvert passe au mois suivant » (`maquette/src/screens/FinanceHome.tsx`).
