---
id: PROD-RESERVATION-DEMO
titre: La réservation de démos, un Calendly maison
rubrique: 06-produit
statut: à trancher
mis_a_jour: 2026-11-27
liens: [PROD-HEBERGEMENT, PROD-DEMO-EN-DIRECT, MARQUE-LANDING-PAGE, STRAT-OUTIL-PROSPECTION]
sources: [memory/project-reservation-demo.md, LP LOCMATE/index.html]
---

# La réservation de démos, un Calendly maison

> **En bref** : depuis le 18/11/2026, un visiteur réserve une démo de 30 minutes directement dans la landing ou par un lien envoyé en prospection. L'équipe gère tout depuis l'espace interne Démos.

## Ce qu'il faut savoir
**Le parcours.** « Découvrir LocMate en avant-première » → inscription (e-mail, agence, outils, nombre de biens, nom, tâches qui prennent du temps) → « Merci pour votre inscription ! Envie de découvrir LocMate parmi les premiers ? » → « Réserver une démo » (calendrier intégré, infos déjà saisies reprises) ou « Plus tard ».

**Le titre** : « Découvrez LocMate en 30 minutes. »

**Créneaux.** Démo de 30 min + 10 min de battement, regroupées sur des plages concentrées. Fenêtre glissante : les 3 prochains jours ouvrés, « voir plus » si c'est complet. Depuis le 20/11/2026, plus de phase de lancement : les démos se font sur la maquette, donc sont proposées dès le premier e-mail.

**Le formulaire** reprend l'inscription (« Modifier »), demande le téléphone, « Combien serez-vous ? » et les collègues invités.

**Statuts suivis** : Inscrit, Démo réservée, Démo réalisée, plus annulations, reports et taux de conversion inscription → rendez-vous.

**Espace interne Démos** (3 onglets) : Rendez-vous (« À confirmer » avec Oui/Non), Disponibilités (phrases à compléter), Page de réservation (aperçu à taille réelle). Le fondateur modifie lui-même horaires, jours et textes.

**Sans boîte d'envoi branchée**, aucun e-mail automatique n'est promis : « nous vous écrivons personnellement ». L'équipe confirme à la main. Les e-mails retenus attendent « Envoyer maintenant » ou « Je l'ai déjà envoyé ».

## Dans LocMate
`prospection-locmate/lib/booking.js`, routes `/api/booking/*` (publiques) et `/api/demos/*` (internes), interface `public/demos/` ; dans la landing : `LP LOCMATE/reservation.js` et `.css`. Fondateurs présentés : Ethan Mekies (CEO) et Maxime Giacoletto (COO).

## À trancher
- Boîte d'envoi (SMTP) : le jour où elle est branchée, remettre les textes d'origine (commit `592cc0f`).
- Lecture de l'agenda Google (adresse iCal secrète) et lien de visio (Meet).
- Pile conseillée (Google Workspace pour agenda, Meet et e-mails) : pas encore validée.
