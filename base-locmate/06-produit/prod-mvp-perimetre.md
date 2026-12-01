---
id: PROD-MVP-PERIMETRE
titre: Le MVP montre Carte, Finances, fiche du bien et parcours locatif
rubrique: 06-produit
statut: à trancher
mis_a_jour: 2026-11-27
liens: [PROD-EDITIONS-BUILD, PROD-DEMO-EN-DIRECT, PROD-OFFRES, PROD-INSTALLATION, DOC-AVIS-ECHEANCE]
sources: [maquette/src/lib/edition.ts, maquette/src/lib/access.ts, maquette/src/App.tsx, maquette/src/ui/Shell.tsx, memory/project-demo-mvp.md, memory/feedback-mvp-telecharger.md]
---

# Le MVP montre Carte, Finances, fiche du bien et parcours locatif

> **En bref** : la première version (MVP) se concentre sur le cœur de la gestion : la carte du parc, les finances, la fiche du bien, le parcours locatif et l'installation. Tout ce qui touche aux portails, aux incidents et à l'équipe vient après.

## Ce qu'il faut savoir
MVP veut dire « produit minimum viable » : la plus petite version utile, celle que l'on construit et vend en premier.

**Dans le MVP** :
- Carte (accueil) avec le bloc « À faire » tenu par LocMate ;
- Finances : relevé bancaire, loyers, propriétaires, fin de mois ;
- fiche du bien, nouveau bien, parcours locatif (candidat, engagement, bail, avant l'entrée) ;
- installation de l'agence en 7 étapes ;
- Messages, présentés comme un aperçu avec la mention « À venir ».

**Retiré du MVP** (décisions des 20/11 et 27/11/2026) : Planning, offres et abonnement, « Importer mes données », incidents et interventions (artisan, devis, assurance, coordination), portails et applications mobiles, missions terrain, équipe, espace comptable, rapports.

**Pas d'envoi au locataire.** Le MVP n'a pas de canal vers le locataire. Les documents (avis d'échéance…) se téléchargent (« Télécharger », « Aperçu ») ; rien n'est « envoyé via l'app ». L'indexation ne fait pas l'objet d'un courrier : elle figure sur l'avis d'échéance. L'agent vérifie la révision calculée, puis valide ou modifie.

**Pas d'espace propriétaire pour l'instant** : un document destiné au propriétaire n'y renvoie pas.

**Vocabulaire adapté.** Les mentions « espace locataire / propriétaire / application » sont remplacées par « e-mail ».

## Dans LocMate
- Édition MVP : `MVP_OFF` dans `maquette/src/lib/access.ts` ; `ed(complet, mvp)` et `mvpThreads` dans `maquette/src/lib/edition.ts`.
- Navigation réduite à Carte, Finances, Messages (`maquette/src/ui/Shell.tsx`) ; routes `/planning`, `/import`, `/reprise`, `/rapports` redirigées vers la carte (`maquette/src/App.tsx`).
- Vérification : un script parcourt tous les écrans et cherche les mots retirés ; seule occurrence légitime : « offre de location au Journal de Monaco ».

## À trancher
- Avis d'échéance : la façon de passer de « Envoyer » à « Télécharger » (propositions A, B, C sur le canvas) attend le choix du fondateur ; rien n'est encore changé dans la maquette.
