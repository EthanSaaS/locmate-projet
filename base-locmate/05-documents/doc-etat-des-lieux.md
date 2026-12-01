---
id: DOC-ETAT-DES-LIEUX
titre: L'état des lieux d'entrée et de sortie, fait sur le téléphone
rubrique: 05-documents
statut: acquis
mis_a_jour: 2026-11-27
liens: [DOC-DECOMPTE-DEPOT, DROIT-DEPOT-GARANTIE, DOC-BAIL-CIM-CONDITIONS-GENERALES, PROC-ENTREE-LOCATAIRE, PROC-SORTIE-LOCATAIRE]
sources: [maquette/src/data/edl.ts, maquette/src/lib/edlDoc.ts, maquette/src/screens/EtatDesLieux.tsx, maquette/src/contracts/cim-2025/source.txt]
---

# L'état des lieux d'entrée et de sortie, fait sur le téléphone

> **En bref** : l'agent fait l'état des lieux pièce par pièce sur son téléphone, les deux parties signent au doigt, et LocMate produit un PDF archivé dans la fiche du bien. À la sortie, chaque élément est comparé à l'entrée signée.

## Ce qu'il faut savoir
L'**état des lieux** décrit l'état du logement à l'entrée et à la sortie. Il est établi contradictoirement (en présence des deux parties) lors de la remise et de la restitution des clés (bail CIM, clause 3.1). En loi n° 1.235, il est annexé au bail (art. 9 et 10).

**Trois règles fortes** :
- un élément non contrôlé reste « Non contrôlé » : il n'est jamais réputé en bon état ;
- un état des lieux signé n'est plus modifiable ;
- la sortie lit l'entrée signée sans jamais l'écraser.

**Contenu** : pièces proposées d'après le logement (Entrée, Séjour, Cuisine, chambres, salles de bains, WC, et Terrasse, Balcon, Cave, Parking selon les annexes), chacune avec ses éléments à contrôler, une note et des photos ; compteurs (électricité, eau froide, eau chaude : numéro, index, photo) ; clés, badges et télécommandes avec quantités ; propreté (Propre, À nettoyer, Sale) et observations ; signatures.

**Sortie** : pour chaque élément, l'état d'entrée, l'état de sortie et une **lecture** proposée par LocMate, que l'agent valide : Inchangé, Remis en état, Usure normale, Dégradation. La nouvelle adresse du locataire est notée pour la restitution du dépôt.

La distinction entre usure normale et dégradation est établie par l'agent, contradictoirement avec le locataire. Elle « ne vaut pas, à elle seule, décision de retenue sur le dépôt de garantie ».

## Chiffres, délais, cas
| État constaté | Libellé |
|---|---|
| neuf | Neuf |
| bon | Bon état |
| usage | Usure d'usage |
| degrade | Dégradé |
| hs | Hors d'usage |

Lecture proposée : état meilleur qu'à l'entrée = Remis en état ; identique = Inchangé ; vieillissement jusqu'à « usé » = Usure normale ; « Dégradé » ou « Hors d'usage » = Dégradation à examiner.

Statuts : brouillon → à signer → signé. Signatures : « Pour le bailleur · <agence> » et « Le locataire », horodatées, avec une empreinte du document (une signature électronique qualifiée reste à intégrer).

## Dans LocMate
- Écran mobile « État des lieux » : `maquette/src/screens/EtatDesLieux.tsx` (brouillon enregistré à chaque saisie).
- Données, gabarits de pièces, lecture proposée, anomalies, empreinte : `maquette/src/data/edl.ts`.
- PDF (« État des lieux d'entrée » / « État des lieux de sortie ») : `edlHtml` dans `maquette/src/lib/edlDoc.ts`.
- Les dégradations de sortie deviennent des retenues proposées sur le dépôt (montant à chiffrer par l'agent) : `proposeDeductions` dans `maquette/src/lib/deposits.ts`.
