# À trancher

Toutes les décisions encore ouvertes, rassemblées depuis les fiches (section « À trancher »). Fichier généré : pour fermer un point, le décider, mettre à jour la fiche (retirer la section), ajouter une ligne dans [DECISIONS.md](DECISIONS.md), puis relancer `node base-locmate/outils/generer-index.mjs`.

36 fiches concernées.

## Droit monégasque

### [Secteur protégé, bail écrit, déclaration sous 8 jours et visa](01-droit-monaco/droit-1235-bail-et-declaration.md)

- Visa ou déclaration : la loi (art. 35) parle de visa, l'arrêté (art. 3) d'une déclaration sous 8 jours avec copie du bail enregistré. Quand chaque formalité s'applique-t-elle ? (point ouvert du référentiel)

### [Loyer payable d'avance et quittance gratuite](01-droit-monaco/droit-1235-paiement-quittance.md)

- Forme du reçu en cas de paiement partiel : le texte prévoit une quittance gratuite (art. 17) ; la forme du reçu reste à fixer (point ouvert du référentiel).

### [Enregistrement du bail et frais à la charge du preneur](01-droit-monaco/droit-enregistrement-bail.md)

- Frais d'enregistrement du secteur protégé : le régime précis n'a pas été confirmé avec l'agence ; aucun taux n'est proposé.
- Taux d'aide à l'enregistrement pour l'habitation : à arrêter avant d'en faire une valeur par défaut pour tous les régimes.

### [Secteur libéralisé (loi n° 887), un régime à part](01-droit-monaco/droit-loi-887.md)

- Textes associés : l'ordonnance-loi n° 669 et l'ordonnance souveraine d'application restent à consulter (dépôt, formalités, congé du bailleur). Elles sont à intégrer au référentiel.

### [Questions juridiques encore ouvertes dans le référentiel](01-droit-monaco/droit-points-ouverts.md)

Chaque ligne du tableau ci-dessus est une décision ouverte.

## Comptabilité

### [Clôture du mois et clôture de l'exercice](02-comptabilite/compta-cloture.md)

- Rythme de clôture : mensuel par défaut, ou trimestriel selon le compte rendu de gestion ? Question ouverte depuis le 29/10/2026.

### [Le cycle d'un loyer, de l'échéance au reversement](02-comptabilite/compta-cycle-loyer.md)

- Reversement au propriétaire et honoraires d'un trimestre payé d'avance : « tout le trimestre au mois de l'encaissement, ou mois par mois » — règle à valider avec l'agence.

### [Deux comptabilités séparées, gestion et agence, et leur plan de comptes](02-comptabilite/compta-deux-comptabilites.md)

- Compte 511200 des paiements déclarés : libellé marqué « (à valider) ».
- Compte 411 des honoraires de location : client = preneur ou bailleur, « à confirmer ».

### [Frais bancaires du compte de gestion](02-comptabilite/compta-frais-bancaires.md)

- Écriture exacte côté comptabilité de gestion (le 627 est un compte de l'agence) : « reste à confirmer avec le cabinet ».

### [Tout part du relevé bancaire déposé par l'agence](02-comptabilite/compta-import-releves.md)

- Connexion directe aux banques (EBICS, protocole d'échange bancaire) prévue en V2, banque par banque : disponibilité à vérifier auprès des banques des agences pilotes.

### [TVA de la période, vérifier, valider, déclarer](02-comptabilite/compta-tva-declaration.md)

- TVA sur les pénalités de retard (compte 708) : point resté ouvert avec le cabinet le 23/11/2026.

## Process métier

### [Réviser un loyer chaque année (indexation)](03-process-metier/proc-indexation.md)

- Maquette contre version complète : dans la maquette, l'agence saisit le nouvel indice et la tâche disparaît 14 jours après sa date ; dans LocMate, l'indice est lu à l'INSEE et la révision reste à traiter tant qu'elle ne l'est pas. Que montrer dans la maquette ?
- Les quatre cas absents de la maquette (rattrapage sur avis déjà envoyés, indice pas encore paru, plafond légal, « Ne pas appliquer ») : à y ajouter ou non.
- Pas de courrier au locataire (les deux éditions, depuis le 29/11/2026) : la révision figure sur l'avis d'échéance. L'agent la vérifie dans le panneau des avis du mois (proposition C), puis valide ou modifie les indices. Voir [PROC-APPEL-LOYERS](proc-appel-loyers.md).

### [Le parcours locatif en 4 étapes](03-process-metier/proc-parcours-locatif.md)

- Séparer mandat, engagement et bail en trois documents distincts, en gardant la chaîne mandat valide → engagement signé et payé → bail (proposition du 19/11/2026, rien dans la maquette avant validation).
- Bail sans engagement (renouvellement, locataire en place) : quel chemin ?
- « Créer un bail » depuis la fiche du bien ouvre encore le bail seul, hors parcours : à garder ou non.

## Automatisations

### [Lire les indices et préparer chaque révision de loyer](04-automatisations/auto-indexation.md)

- La maquette fait saisir le nouvel indice et retire la tâche 14 jours après la date ; LocMate lit l'INSEE et garde la révision tant qu'elle n'est pas traitée. Aligner la maquette ou non.
- Édition MVP : pas de courrier au locataire, la révision apparaît sur l'avis ; choix entre les propositions A, B et C du canvas.

## Documents

### [L'avis d'échéance, ce que le locataire doit payer et comment](05-documents/doc-avis-echeance.md)

- Choix de la présentation « Télécharger / Aperçu » parmi les propositions A, B et C du canvas : rien n'est changé dans la maquette avant ce choix.

### [Engagement de location « révision 1 », l'engagement du seul preneur](05-documents/doc-engagement-revision-1.md)

- Quel modèle fait foi dans le produit : la rédaction de la maquette (bilatérale, 4 articles) ou la révision 1 (unilatérale, 7 articles, décompte détaillé) ?

### [Mandat de gestion « version 1 », pouvoirs, reversements et durée](05-documents/doc-mandat-version-1.md)

- Quel texte fait foi dans le produit : le mandat à 3 articles de la maquette ou la version 1 à 6 articles ?

### [Mise en page commune des documents LocMate](05-documents/doc-mise-en-page.md)

- Passer les contrats (bail CIM, engagement, mandat) en police LocMate (Plus Jakarta Sans) : proposé sur le canvas « Documents · police LocMate » le 17/11/2026 ; html.ts et docx.ts restent en Georgia en attendant la validation.

## Produit

### [Biens, fiche du bien et parcours locatif](06-produit/prod-biens-et-baux.md)

- Séparer mandat, engagement et bail en trois documents distincts (en gardant la chaîne mandat valide → engagement signé et payé → bail) : proposition sur canvas du 19/11/2026, en attente.
- Bail sans engagement (renouvellement, locataire déjà en place) : comment l'ouvrir.
- « Créer un bail » depuis la fiche du bien ouvre encore le bail seul, pas le parcours.

### [La carte des modules et des écrans](06-produit/prod-carte-modules.md)

- « Support LocMate » et « back office » : dessinés sur le canvas, à ne pas construire tant que le fondateur n'a pas décidé.

### [Les choix techniques de la maquette et du futur produit](06-produit/prod-choix-techniques.md)

- Disponibilité d'EBICS à vérifier auprès des banques des agences pilotes.

### [Ce qui est en ligne sur locmate.app](06-produit/prod-hebergement.md)

- Adresse plus propre pour l'outil (`outil.locmate.app`) : demande un enregistrement DNS chez OVH, géré par les développeurs.

### [L'installation de l'agence en 7 étapes](06-produit/prod-installation.md)

- Sortis du parcours, sans décision sur leur place : banque, garantie financière, assurance RC, équipe, portails, relances.

### [Le MVP montre Carte, Finances, fiche du bien et parcours locatif](06-produit/prod-mvp-perimetre.md)

- Avis d'échéance : la façon de passer de « Envoyer » à « Télécharger » (propositions A, B, C sur le canvas) attend le choix du fondateur ; rien n'est encore changé dans la maquette.

### [Trois offres, selon ce que l'agence veut arrêter de faire](06-produit/prod-offres.md)

- Les prix sont une « hypothèse commerciale de la maquette » ; la landing les dit « indicatifs ». La grille définitive n'est pas arrêtée (le cadrage initial parlait de 500 à 1 000 € par mois et par agence).

### [Encaisser les abonnements sans Stripe](06-produit/prod-paiement-abonnements.md)

- Choix du prestataire (Paddle, Polar ou autre).
- Absence de Monaco chez Stripe à confirmer sur stripe.com/global.

### [La réservation de démos, un Calendly maison](06-produit/prod-reservation-demo.md)

- Boîte d'envoi (SMTP) : le jour où elle est branchée, remettre les textes d'origine (commit `592cc0f`).
- Lecture de l'agenda Google (adresse iCal secrète) et lien de visio (Meet).
- Pile conseillée (Google Workspace pour agenda, Meet et e-mails) : pas encore validée.

## Stratégie et marché

### [Le calendrier de lancement : jalons et seuils d'arrêt](07-strategie-marche/strat-calendrier-jalons.md)

- Le fondateur retient-il ce calendrier ? Les sources ne disent pas si les 2 lettres du 27/11/2026 sont signées.
- Le noyau sera-t-il prêt pour un mois réel en décembre ?

### [Encaisser les abonnements depuis Monaco, sans Stripe](07-strategie-marche/strat-encaissement-abonnements.md)

- Quel prestataire : Paddle, Polar, ou un autre ?
- Faut-il confirmer définitivement l'absence de Stripe pour Monaco ?

### [La grille tarifaire : ce qui est dans la maquette et ce qui est envisagé](07-strategie-marche/strat-grille-tarifaire.md)

- Quel prix catalogue : 390 € unique (conseil simulé), la fourchette 590–990 € (note), ou les trois offres 149/279/479 € (maquette) ?
- L'unité facturée : par agence, par périmètre, avec des lots inclus ?
- Garde-t-on la logique à trois offres, ou un prix unique pour le noyau plus des modules ?

### [La lettre de pilote : une page signée avant de commencer](07-strategie-marche/strat-lettre-pilote.md)

- Le fondateur retient-il la lettre (recommandation d'un conseil simulé) à la place des 8 semaines gratuites de la note ?
- Rédiger la lettre elle-même (aucun modèle dans les sources).

### [Le mois en parallèle : tester sur de vrais dossiers sans toucher à l'argent](07-strategie-marche/strat-mode-parallele.md)

- Le fondateur retient-il ce mode (recommandation d'un conseil simulé) ?
- Le noyau sera-t-il assez construit au 01/12/2026 pour traiter un vrai mois ?

### [Les modules payants : seulement après avoir mesuré les heures gagnées](07-strategie-marche/strat-modules-automatisation.md)

- Retient-on la vente en modules, et lesquels ?
- Ces conditions viennent d'un conseil simulé : le fondateur doit les confirmer.

### [L'offre fondateur : 290 € par mois pendant 12 mois pour les pilotes](07-strategie-marche/strat-offre-fondateur.md)

- Le prix fondateur exact (290 € recommandé, fourchette 290–390 €) et le tarif d'arrivée après 12 mois.
- Le seuil de la garantie, à fixer après la première mesure.
- Facturer au jour 31 suppose que le noyau existe à cette date : le calendrier n'est pas résolu.

### [Le programme pilote : deux agences comme laboratoire, pas comme vitrine](07-strategie-marche/strat-programme-pilotes.md)

- Durée du pilote : 8 semaines, 4 semaines, ou un mois en parallèle ?
- Pilote entièrement gratuit, ou prix écrit d'avance et facturé si le critère est atteint ?
- Périmètre exact promis aux pilotes, avec exclusions écrites.
- Limites d'onboarding, de support et de développements spécifiques.
- Les deux agences pilotes sont-elles identifiées et d'accord ?

## Marque

### [Couleurs et polices](08-marque/marque-couleurs-typo.md)

- Documents (bail, engagement, mandat) en police LocMate (Plus Jakarta Sans) au lieu de Georgia : proposé sur le canvas le 17/11/2026, en attente de validation.
