---
id: PROD-PORTAIL-ARTISAN
titre: Le portail artisan, un lien sans compte
rubrique: 06-produit
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROD-OFFRE-CONNECTER, PROD-MESSAGES-INCIDENTS, PROD-PORTAILS-ASSUREUR-COMPTABLE, PROC-INCIDENTS]
sources: [maquette/src/screens/ArtisanPortal.tsx, memory/project-locmate.md]
---

# Le portail artisan, un lien sans compte

> **En bref** : l'artisan reçoit un lien sécurisé. Sans créer de compte, il lit la mission, envoie son devis, choisit un créneau et joint sa facture. Offre Connecter.

## Ce qu'il faut savoir
**Un lien, aucun compte.** Le lien est propre à une intervention. Si l'agence le coupe : « Ce lien n'est plus actif », « Demandez un nouveau lien à l'agence ».

**Quatre étapes** : Mission → Devis → Rendez-vous → Fin des travaux.

**Ce que fait l'artisan** :
- « Préparer mon devis » : chiffré ligne par ligne ;
- choisir un rendez-vous dans la grille des disponibilités du locataire (« En vert, les moments où le locataire est disponible ») ;
- signer le bon d'intervention sur son téléphone, « Joindre ma facture » ;
- écrire à l'agence dans le fil de l'incident.

**Le prestataire est une entité à part** dans les données, pour un futur espace artisan commun à plusieurs agences. Cet espace multi-agences n'est pas développé.

**Fiches prestataires réutilisables** : vue « Prestataires » côté agence.

**Pas de demande de devis automatique aux artisans** dans la V1 voulue en octobre 2026 : l'agence garde la main.

## Dans LocMate
`maquette/src/screens/ArtisanPortal.tsx`, route `/intervention/:token` (hors connexion). Actif seulement si l'offre de l'agence comprend `artisan_portal`. Envois de fichiers simulés.
