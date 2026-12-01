---
id: PROD-PORTAIL-PROPRIETAIRE
titre: L'espace propriétaire
rubrique: 06-produit
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROD-OFFRE-AUTOMATISER, PROD-OFFRE-CONNECTER, COMPTA-RELEVES-PROPRIETAIRES, PROD-MVP-PERIMETRE]
sources: [maquette/src/screens/Portal.tsx, memory/project-locmate.md]
---

# L'espace propriétaire

> **En bref** : le propriétaire voit son versement du mois expliqué ligne par ligne, télécharge ses relevés de gestion et valide les devis. Offre Automatiser (validation des devis : Connecter).

## Ce qu'il faut savoir
**Promesse affichée** : « Chaque montant, expliqué sans jargon. »

**Trois onglets** : Accueil, Finances, Documents.

**Ce qu'il y fait** :
- voir « Votre versement d'octobre », ouvrir « Comment est calculé ce montant ? » (loyers, honoraires et frais, ligne par ligne) ;
- filtrer par bien ; voir les dépôts de garantie détenus pour ses locataires ;
- télécharger ses relevés de gestion : du mois, du trimestre (dernier trimestre terminé) et de l'année, bien par bien ;
- suivre une intervention dans son bien, « Voir les devis (PDF) », « Valider le devis » ou « Refuser le devis » ;
- écrire à son gestionnaire : « la réponse arrive ici ».

**Pas d'espace propriétaire dans le MVP.** Décision du 24/11/2026 : aucun document destiné au propriétaire ne doit y renvoyer pour l'instant.

## Dans LocMate
`maquette/src/screens/Portal.tsx` (`OwnerPhone`, `ByProperty`), route `/espace/:id` (droit `owner_portal`). Validation des devis : droit `quote_approval` (Connecter). Écran protégé (`lm-keep`).
