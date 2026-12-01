---
id: DOC-DECOMPTE-DEPOT
titre: Le décompte de restitution du dépôt de garantie
rubrique: 05-documents
statut: acquis
mis_a_jour: 2026-11-27
liens: [DROIT-DEPOT-GARANTIE, DOC-ETAT-DES-LIEUX, PROC-SORTIE-LOCATAIRE, COMPTA-DEPOTS-GARANTIE]
sources: [maquette/src/lib/financeDocs.ts, maquette/src/lib/deposits.ts, maquette/src/ui/Deposit.tsx]
---

# Le décompte de restitution du dépôt de garantie

> **En bref** : après la sortie, LocMate prépare une lettre au locataire, à sa nouvelle adresse : dépôt versé, retenues justifiées, montant restitué et date limite. L'agent vérifie et chiffre chaque retenue avant l'envoi.

## Ce qu'il faut savoir
**Préparation** : LocMate propose les retenues (loyers et charges restant dus, dégradations de l'état des lieux de sortie à chiffrer, régularisation des charges, autre). Rien n'est appliqué sans l'agent. Le délai de restitution est celui du bail : deux mois au plus après la remise des clés dans le bail CIM.

**Contenu de la lettre** (modèle validé sur le canvas) :
- « Votre dépôt de garantie », logement et bail, nom et nouvelle adresse du locataire ;
- « Madame, Monsieur, » puis : la location a pris fin le …, décompte établi en comparant l'état des lieux de sortie à celui d'entrée ;
- montant « À vous restituer » en vert, « Au plus tard le … » (ou « Restitué le … »), par virement ;
- si les retenues dépassent le dépôt : « Reste à votre charge » en rouge, avec IBAN du compte mandant et référence ;
- calcul : dépôt versé à l'entrée − retenues ;
- « Le détail des retenues », chacune avec son justificatif (« État des lieux de sortie du … », « Décompte des charges », « Compte locataire · loyers et charges restant dus ») ;
- « Votre remboursement » (RIB à transmettre si besoin) ; « Votre location » (logement, bail, remise des clés) ; salutations et signature.

Le délai « à confirmer » pour un régime autre que le bail CIM reste dans la fenêtre de l'agence : il n'est pas imprimé.

## Chiffres, délais, cas
| Statut | Libellé |
|---|---|
| brouillon | Décompte à envoyer (« Brouillon · rien n'est envoyé ») |
| envoye | Décompte envoyé · à restituer |
| restitue | Restitué (virement saisi, confirmé au prochain relevé) |

## Dans LocMate
- Lettre : `depositSettlementHtml` dans `maquette/src/lib/financeDocs.ts`.
- Retenues, statuts, délai : `maquette/src/lib/deposits.ts`.
- Écran Argent › Loyers › « Dépôts de garantie » (« Envoyer au locataire », « Restitution enregistrée ») : `maquette/src/ui/Deposit.tsx`.
