---
id: DROIT-ENREGISTREMENT-BAIL
titre: Enregistrement du bail et frais à la charge du preneur
rubrique: 01-droit-monaco
statut: à trancher
mis_a_jour: 2026-11-27
liens: [DOC-BAIL-CIM-CONDITIONS-GENERALES, DOC-ENGAGEMENT-REVISION-1, DROIT-1235-BAIL-ET-DECLARATION]
sources: [maquette/src/contracts/cim-2025/source.txt, maquette/src/contracts/bridge.ts, maquette/src/domain/parcours.ts, maquette/src/screens/BailFlow.tsx, LocMate_Specification_Creation_Bien_Bail.docx, Engagement de location - révision 1.pdf]
---

# Enregistrement du bail et frais à la charge du preneur

> **En bref** : le bail est enregistré (un des exemplaires sert à l'enregistrement) et les frais sont payés par le preneur. LocMate aide au calcul sur la base annuelle loyer + charges, sans tenir le taux pour universel.

## Ce qu'il faut savoir
L'**enregistrement** est le dépôt du bail auprès de l'administration fiscale, qui perçoit des droits. En secteur protégé, la déclaration de location doit joindre une copie du bail enregistré.

**Bail CIM, clause 12** : les frais d'enregistrement et de bail sont à la charge du preneur. Pour la perception des droits seulement, les parties évaluent les charges annuelles en sus du loyer ; cette évaluation n'est pas opposable au décompte réel du syndic. Le bail est « Fait en triple exemplaire, dont un pour l'enregistrement ».

**Bail CIM, clause 5.1** : les frais d'assurance du locataire, d'état des lieux, de timbres d'enregistrement, les honoraires d'agence et les taxes locatives sont à la charge du preneur.

**Aide au calcul** : pour l'habitation, LocMate prévoit un calcul d'aide sur base annuelle loyer + charges, selon le paramétrage retenu. Le taux n'est pas considéré comme universel tant qu'il n'est pas validé pour tous les régimes. Des frais et timbres manuels peuvent s'ajouter.

## Chiffres, délais, cas
| Exemple | Montant | Source |
|---|---|---|
| Enregistrement (décompte de l'engagement) | 120 € | Engagement de location, révision 1 |
| Frais administratifs et timbres fiscaux | 120 € | idem |

## Dans LocMate
- Champ « Charges annuelles estimées (pour l'enregistrement) » obligatoire quand le loyer est hors charges : `maquette/src/contracts/libre.ts`.
- Frais du bail : `registrationRate: null`, `registrationValidated: false` dans `maquette/src/contracts/bridge.ts`.
- Message à l'étape frais : « Taux suggéré pour l'habitation, à valider juridiquement : non universel » ; en secteur protégé : « régime d'enregistrement non confirmé, aucun taux proposé » : `maquette/src/screens/BailFlow.tsx`.
- Point « Enregistrement du bail » (document « Bail enregistré ») à l'étape « Avant l'entrée dans le bien » : `maquette/src/domain/parcours.ts`.

## À trancher
- Frais d'enregistrement du secteur protégé : le régime précis n'a pas été confirmé avec l'agence ; aucun taux n'est proposé.
- Taux d'aide à l'enregistrement pour l'habitation : à arrêter avant d'en faire une valeur par défaut pour tous les régimes.
