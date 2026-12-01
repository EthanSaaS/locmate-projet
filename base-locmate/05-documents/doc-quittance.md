---
id: DOC-QUITTANCE
titre: La quittance de loyer, seulement pour une échéance payée en totalité
rubrique: 05-documents
statut: acquis
mis_a_jour: 2026-11-27
liens: [DROIT-1235-PAIEMENT-QUITTANCE, DOC-AVIS-ECHEANCE, DOC-MISE-EN-PAGE, COMPTA-COMPTE-LOCATAIRE]
sources: [maquette/src/lib/financeDocs.ts, maquette/src/ui/TenantAccount.tsx, maquette/src/ui/AccountDocs.tsx, maquette/src/data/legal.ts]
---

# La quittance de loyer, seulement pour une échéance payée en totalité

> **En bref** : quand une échéance est réglée en totalité, LocMate produit la quittance : l'agence, pour le compte du propriétaire, reconnaît avoir reçu la somme et en donne quittance. Elle est datée du jour du paiement et sépare loyer et charges.

## Ce qu'il faut savoir
La **quittance** prouve le paiement d'une période. Elle est gratuite et distingue le loyer des charges (loi n° 1.235, art. 17). Un paiement partiel ne donne pas de quittance.

**Contenu** (modèle validé sur le canvas « Avis d'échéance et quittances ») :
- titre de la période payée (« Loyer de novembre 2026 » ou « Loyer du trimestre · … à … ») ;
- « Reçu le … », montant reçu en grand et en vert, « Réglé en totalité », mode de paiement ou détail des versements s'il y en a eu plusieurs ;
- tableau : loyer, provision sur charges (× nombre de mois pour un trimestre), TVA si besoin, total reçu ;
- phrase de quittance encadrée : « <agence>, pour le compte de <propriétaire>, propriétaire, reconnaît avoir reçu de <locataire> la somme de … (montant en lettres) au titre du loyer et des charges du logement situé …, pour la période du … au …, et lui en donne quittance, sous réserve de tous ses droits. » ;
- « Votre location » : logement, bail, loyer prévu au bail ;
- « Fait à Monaco, le <date du paiement> » et « Pour le propriétaire » (agence, gestionnaire) ;
- « Document à conserver : il prouve le paiement de cette période. »

**Relevé de compte locataire** : document voisin, à la demande. Total appelé, total réglé, solde (« À jour », « dû » ou « en votre faveur »), dépôt de garantie, et chaque mouvement avec débit, crédit et solde.

## Dans LocMate
- Quittance : `quittanceHtml` dans `maquette/src/lib/financeDocs.ts`.
- Liste « Quittances » de la fiche compte du locataire (une par échéance réglée en totalité, à ouvrir, imprimer ou enregistrer en PDF) : `maquette/src/ui/TenantAccount.tsx`.
- Relevé de compte locataire : `tenantStatementHtml` dans `maquette/src/lib/financeDocs.ts`, bouton dans `maquette/src/ui/AccountDocs.tsx`.
