---
id: DOC-ENGAGEMENT-LOCATION
titre: L'engagement de location, étape 2 du parcours locatif
rubrique: 05-documents
statut: acquis
mis_a_jour: 2026-11-27
liens: [DOC-ENGAGEMENT-REVISION-1, DOC-BAIL-GENERATION-ENVOI, PROC-PARCOURS-LOCATIF, DOC-ENGAGEMENT-LOCATION]
sources: [maquette/src/contracts/engagement.ts, maquette/src/domain/parcours.ts, maquette/src/screens/ParcoursLocatif.tsx, LocMate_Specification_Creation_Bien_Bail.docx]
---

# L'engagement de location, étape 2 du parcours locatif

> **En bref** : une fois le candidat choisi, l'engagement de location fixe le bien, le loyer, la somme versée par le candidat et la date limite de signature du bail. Signé et payé, il débloque l'étape du bail.

## Ce qu'il faut savoir
**Quand** : étape 2 du parcours locatif, après « Candidat locataire » et avant « Bail ». Un modèle unique, sans choix de forme.

**Page « Vérifiez l'engagement »** : à gauche les informations (bien, bailleur(s), candidat(s), loyer, charges, montant, dates), chacune avec « Modifier » ; à droite le modèle prérempli (« Agrandir »). Les deux dates se choisissent au calendrier.

**Contenu du modèle** (rédaction provisoire) :
- Parties : bailleur(s) (« LE BAILLEUR ») et candidat(s) (« LE CANDIDAT LOCATAIRE »), identité complète ou société avec RCI, siège et représentant.
- Article 1 · Objet : le bien, le quartier, le secteur.
- Article 2 · Conditions financières : loyer mensuel, provision sur charges.
- Article 3 · Somme versée par le candidat à la signature.
- Article 4 · Signature du bail : date limite.
- Date de signature de l'engagement, à Monaco ; signatures du bailleur et du candidat.

**Après** : « Envoyer l'engagement à la signature », puis deux cases : « Engagement signé » et « Montant … payé par le candidat ». Les deux débloquent la suite.

## Chiffres, délais, cas
| Pour passer l'étape | Obligatoire |
|---|---|
| Rédaction | Date de signature de l'engagement ; date limite de signature du bail |
| Après envoi | Engagement signé ; montant payé |

Le montant à verser est prérempli avec le loyer du lot.

## Dans LocMate
- Modèle remplaçable : `engagementDoc` et `TEXTES` dans `maquette/src/contracts/engagement.ts`.
- Écran et règles de passage : `maquette/src/screens/ParcoursLocatif.tsx`, `stepNeeds` dans `maquette/src/domain/parcours.ts`.
