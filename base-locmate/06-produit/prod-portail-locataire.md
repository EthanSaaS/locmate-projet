---
id: PROD-PORTAIL-LOCATAIRE
titre: L'espace locataire
rubrique: 06-produit
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROD-OFFRE-AUTOMATISER, PROD-MESSAGES-INCIDENTS, PROD-APPS-MOBILES, PROD-MVP-PERIMETRE]
sources: [maquette/src/screens/TenantApp.tsx, memory/project-locmate.md, memory/feedback-refonte-lumineux.md]
---

# L'espace locataire

> **En bref** : le locataire paie, retrouve ses quittances, signale un problème et écrit à son agence, sans téléphoner. Offre Automatiser.

## Ce qu'il faut savoir
**Forme.** Un site en ligne, sans téléchargement (« V1 bis »), puis une application mobile. Décision du 15/10/2026 : la messagerie passe d'abord par l'espace locataire en ligne, pas par une application.

**Quatre onglets** : Accueil, Messages, Demandes, Compte.

**Ce qu'il y fait** :
- voir « À faire maintenant », son compte (« Mis à jour à chaque règlement reçu par l'agence »), ses paiements et quittances, son dépôt de garantie ;
- « Virement à faire depuis votre banque » : LocMate n'encaisse rien ;
- « Un problème dans le logement ? » : choisir le type (Fuite d'eau ; Chauffage, eau chaude ; Électricité ; Porte, serrure ; Électroménager ; Autre chose), ajouter des photos, envoyer ;
- indiquer ses disponibilités sur « le même calendrier que votre agence et l'artisan, mis à jour en direct » ;
- suivre ses demandes (En cours, Terminées), répondre « Le problème persiste » ;
- déposer son attestation d'assurance.

**Codes couleur** (préférence mobile) : bleu clair = à jour, rouge = en retard ou à régler.

**Pièces jointes** : photos et PDF jusqu'à 10 Mo.

## Dans LocMate
`maquette/src/screens/TenantApp.tsx`, routes `/app-locataire` et `/app-locataire/:id` (droit `tenant_portal`). Écran protégé (`lm-keep`). Absent de l'édition MVP.
