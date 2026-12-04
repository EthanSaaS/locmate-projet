# Journal des décisions

Les décisions qui ont façonné LocMate, de la plus récente à la plus ancienne. Une ligne par décision : ce qui a été décidé, le domaine, où trouver le détail.

**Pour ajouter une décision** : une ligne en haut du tableau, avec la date du jour et la fiche concernée.

> Les verdicts du **conseil simulé** (06/11) sont des recommandations produites par une IA, pas des décisions. Ils sont listés à part, en bas.

| Date | Domaine | Décision | Détail |
|---|---|---|---|
| 2026-12-04 | Compta | Import du relevé : solde final contrôlé à chaque import (concorde ou écart affiché) ; résultat minimaliste, l'aperçu ligne par ligne des opérations lues s'ouvre au clic (« Voir les N opérations lues ») ; codé dans les deux maquettes | [COMPTA-IMPORT-RELEVES](02-comptabilite/compta-import-releves.md) |
| 2026-12-04 | Compta | Import du relevé bancaire : PDF bancaire et CSV seulement (Excel et PDF scanné retirés des deux éditions de la maquette) | [COMPTA-IMPORT-RELEVES](02-comptabilite/compta-import-releves.md) |
| 2026-11-29 | Compta | Loyers trimestriels (la majorité) : le trimestre est reversé à son encaissement ; le relevé de gestion trimestriel part en fin de trimestre. La comptabilité reste mensuelle (rapprochement bancaire, rapprochement du mois, factures et frais des lots) ; la frise n'affiche que les étapes du mois et indique « mois 1, 2 ou 3 du trimestre » ; pas de relances dans la frise (hors MVP) ; étapes « Reversements aux propriétaires », « Relevé de gestion T4 · À envoyer » (validé provisoirement, implémenté dans la maquette) | [COMPTA-RELEVES-PROPRIETAIRES](02-comptabilite/compta-releves-proprietaires.md) |
| 2026-11-29 | Process | Pas de clôture visuelle des mois : la frise d'un mois affiche les étapes datées dans ce mois, chacune étiquetée de son mois (début novembre = fin d'octobre) ; chevauchement d'un mois seulement ; les chiffres du haut restent ceux du mois choisi ; valider le rapprochement du mois coche l'étape (plus d'encadré « mois terminé ») | [PROC-CALENDRIER-DU-MOIS](03-process-metier/proc-calendrier-du-mois.md) |
| 2026-11-29 | Compta | Le relevé de gestion part dès que le montant à reverser est connu (loyer encaissé) ; un loyer non encaissé n'empêche pas l'envoi : mention « loyer en retard » | [COMPTA-RELEVES-PROPRIETAIRES](02-comptabilite/compta-releves-proprietaires.md) |
| 2026-11-29 | Process | Révisions de loyer : alerte dans À faire 7 jours avant le jour d'envoi des avis (calendrier de l'agence), validables tout de suite ; sinon validées avec les avis le jour J | [PROC-APPEL-LOYERS](03-process-metier/proc-appel-loyers.md) |
| 2026-11-29 | Process | Avis du mois = proposition C : une ligne dans À faire, révisions vérifiées dans le panneau des avis, un PDF par avis au nom du locataire et du lot, .zip pour tout ; pas de courrier d'indexation | [PROC-APPEL-LOYERS](03-process-metier/proc-appel-loyers.md) |
| 2026-11-27 | Organisation | Le savoir métier est capitalisé dans `base-locmate/` | [LISEZ-MOI](LISEZ-MOI.md) |
| 2026-11-27 | Produit | Édition MVP : sans Planning, offres, import, incidents, portails, apps mobiles, missions terrain ni équipe. Installation gardée, Messages « À venir » | [PROD-MVP-PERIMETRE](06-produit/prod-mvp-perimetre.md) |
| 2026-11-27 | Produit | Dans le MVP, les documents aux locataires se téléchargent, rien n'est « envoyé via l'app ». Pas de courrier d'indexation : la révision figure sur l'avis | [AUTO-AVIS-ECHEANCE](04-automatisations/auto-avis-echeance.md) |
| 2026-11-27 | Compta | Exports et espace du cabinet comptable retirés de l'édition MVP | [COMPTA-PORTAIL-COMPTABLE](02-comptabilite/compta-portail-comptable.md) |
| 2026-11-27 | Marque | Toute vidéo ou image du produit est une capture de la vraie maquette | [MARQUE-VISUELS-PRODUIT](08-marque/marque-visuels-produit.md) |
| 2026-11-26 | Compta | Système comptable revu avec le cabinet : pas de 411 locataire en gestion, dépôt de garantie au 165 par bail, journaux BQ/OD (gestion) et AC/VT/BQ/OD/CA (agence), virement des honoraires = création de la facture | [COMPTA-DEUX-COMPTABILITES](02-comptabilite/compta-deux-comptabilites.md) |
| 2026-11-26 | Compta | Frais bancaires du compte de gestion à la charge de l'agence | [COMPTA-FRAIS-BANCAIRES](02-comptabilite/compta-frais-bancaires.md) |
| 2026-11-26 | Process | Indexation : indices INSEE lus chaque jour à 12 h 45, révision affichée à M-1, avis bloqué tant qu'elle n'est pas appliquée, validation par l'administrateur ou le comptable, jamais recalculée après coup | [PROC-INDEXATION](03-process-metier/proc-indexation.md) |
| 2026-11-26 | Marque | Film « vision » v1 gardé ; v2 sur « Flashing Lights », fond ciel de la landing | [MARQUE-VIDEOS](08-marque/marque-videos.md) |
| 2026-11-25 | Compta | Honoraires de gestion : une seule facture globale par mois (HON-AAAA-MM), une ligne par mandat | [COMPTA-VIREMENT-HONORAIRES](02-comptabilite/compta-virement-honoraires.md) |
| 2026-11-25 | Compta | Pas de TVA sur les loyers en pratique (seulement baux commerciaux, pas encore gérés) | [COMPTA-TVA-REGIMES](02-comptabilite/compta-tva-regimes.md) |
| 2026-11-25 | Compta | Relevé trimestriel établi à la fin du trimestre, sur le dernier trimestre terminé (3 mois complets) | [COMPTA-RELEVES-PROPRIETAIRES](02-comptabilite/compta-releves-proprietaires.md) |
| 2026-11-25 | Documents | Avis d'échéance retravaillés (mensuel, prorata, révision) et quittance reprise d'après le canvas | [DOC-AVIS-ECHEANCE](05-documents/doc-avis-echeance.md) |
| 2026-11-24 | Produit | Pas d'espace propriétaire pour l'instant : aucun document n'y renvoie | [PROD-PORTAIL-PROPRIETAIRE](06-produit/prod-portail-proprietaire.md) |
| 2026-11-24 | Site | Référencement de locmate.app ouvert (/outil/ et /demo/ non indexés) | [PROD-HEBERGEMENT](06-produit/prod-hebergement.md) |
| 2026-11-23 | Compta | Règles validées avec le cabinet : deux comptabilités, un seul 467 par lot, pas de clôture figée, ligne non reconnue = alerte (pas de 471), fournisseurs en 467 (pas de 401), paiement partiel au prorata du TTC, TVA côté agence sur les honoraires, boni sur désistement en 70603, pénalités en 708 | [COMPTA-DEUX-COMPTABILITES](02-comptabilite/compta-deux-comptabilites.md) |
| 2026-11-23 | Produit | L'Installation en 7 étapes remplace la Reprise après la connexion | [PROD-INSTALLATION](06-produit/prod-installation.md) |
| 2026-11-23 | Marque | Le personnage s'appelle « LocMate », jamais « Mate » ; le nuage devient le logo | [MARQUE-PERSONNAGE](08-marque/marque-personnage.md) |
| 2026-11-23 | Marque | Animation sobre et amortie, jamais cartoon. Phrase : « Le coéquipier de la gestion locative à Monaco. » | [MARQUE-MOTION](08-marque/marque-motion.md) |
| 2026-11-23 | Site | locmate.app en https, outil et Démos sous /outil/ ; pas de promesse d'e-mail automatique tant que SMTP n'est pas branché | [PROD-HEBERGEMENT](06-produit/prod-hebergement.md) |
| 2026-11-21 | Marque | Reel « make moves » : histoire v2, en français, slogan final en anglais | [MARQUE-VIDEOS](08-marque/marque-videos.md) |
| 2026-11-20 | Commercial | Démos en direct uniquement, sur l'édition MVP ; démo proposée dès le premier e-mail, fenêtre de 3 jours ouvrés | [STRAT-DEMO-EN-DIRECT](07-strategie-marche/strat-demo-en-direct.md) |
| 2026-11-20 | Marque | Plus de trait blanc sous les titres | [MARQUE-DESIGN-PRO](08-marque/marque-design-pro.md) |
| 2026-11-19 | Compta | Un paiement compte dans le mois où il arrive sur le relevé et solde d'abord le plus ancien impayé | [COMPTA-MOIS-DU-PAIEMENT](02-comptabilite/compta-mois-du-paiement.md) |
| 2026-11-18 | Commercial | Réservation de démos en ligne (30 min + 10 min de battement), intégrée à la landing et à l'outil | [STRAT-RESERVATION-DEMO](07-strategie-marche/strat-reservation-demo.md) |
| 2026-11-18 | Marque | Fond « ADN de la LP » version D (dégradé ciel sur 1 500 px) | [MARQUE-FOND-CIEL](08-marque/marque-fond-ciel.md) |
| 2026-11-17 | Business | Société éditrice immatriculée à Monaco : pas de Stripe, piste merchant of record (Paddle, Polar) | [STRAT-ENCAISSEMENT-ABONNEMENTS](07-strategie-marche/strat-encaissement-abonnements.md) |
| 2026-11-17 | Commercial | Le moteur de prospection en ligne devient la référence ; menus Suivi / Prospection / Réglages ; accroches « On a notamment vu que votre agence… » | [STRAT-OUTIL-PROSPECTION](07-strategie-marche/strat-outil-prospection.md) |
| 2026-11-16 | Commercial | Landing en ligne ; plus de page questionnaire : qualification par étapes après l'e-mail, appel à l'action unique | [STRAT-LANDING-QUALIFICATION](07-strategie-marche/strat-landing-qualification.md) |
| 2026-11-13 | Commercial | Outil de prospection créé ; 101 agences (liste de la Chambre Immobilière), 49 avec gestion locative | [STRAT-MARCHE-MONACO](07-strategie-marche/strat-marche-monaco.md) |
| 2026-11-05 | Pilotes | Charte de succès : 2 agences, 4 semaines visées, 4 critères, décision Accélérer / Ajuster / Revoir | [STRAT-CHARTE-SUCCES-PILOTE](07-strategie-marche/strat-charte-succes-pilote.md) |
| 2026-11-04 | Produit | Identité des propriétaires : une source unique (fiche propriétaire), relue par mandat, engagement et bail | [PROC-MISE-SOUS-GESTION](03-process-metier/proc-mise-sous-gestion.md) |
| 2026-11-04 | Marque | Directions visuelles Bureau / Rapport / Console rejetées ; exploration de refonte arrêtée | [MARQUE-HISTORIQUE-DIRECTIONS](08-marque/marque-historique-directions.md) |
| 2026-11-04 | Documents | Le texte CIM n'imprime pas le représentant d'une société preneuse | [DOC-BAIL-CIM-2025](05-documents/doc-bail-cim-2025.md) |
| 2026-11-03 | Stratégie | Note stratégique : le noyau avant les extensions, abonnement fixe (pas de % des loyers), 2 pilotes | [STRAT-NOYAU-AVANT-EXTENSIONS](07-strategie-marche/strat-noyau-avant-extensions.md) |
| 2026-11-03 | Process | Parcours locatif v2 : trois pièces de base plus « pièce en plus », rappel 10 000 € en rouge, étape 4 sans point bloquant | [PROC-PARCOURS-LOCATIF](03-process-metier/proc-parcours-locatif.md) |
| 2026-11-03 | Documents | Engagement sans conditions suspensives, deux dates choisies au calendrier et un montant versé | [DOC-ENGAGEMENT-LOCATION](05-documents/doc-engagement-location.md) |
| 2026-11-01 | Process | Parcours locatif en 4 étapes, jamais bloquant (« Revenir plus tard ») ; « Clôturer » active le bail | [PROC-PARCOURS-LOCATIF](03-process-metier/proc-parcours-locatif.md) |
| 2026-11-01 | Documents | Baux 1.235, 887 et bureaux sur le contrat provisoire ; secteur libre sur CIM 2025 ; « Tout est prêt » remplace l'écran Contrôle ; « Envoyer » crée le bail et l'envoie à chaque partie | [DOC-BAIL-PROVISOIRE](05-documents/doc-bail-provisoire.md) |
| 2026-11-01 | Process | Le dossier candidat et ses pièces sont gérés dans LocMate | [DOC-PIECES-DU-DOSSIER](05-documents/doc-pieces-du-dossier.md) |
| 2026-10-30 | Automatisations | Relances selon les règles de l'agence, jamais au-delà de la période couverte par les relevés ; modèles de messages modifiables | [AUTO-RELANCES-LOYERS](04-automatisations/auto-relances-loyers.md) |
| 2026-10-30 | Documents | Un mandat par bien, importé (un PDF expiré est refusé) ou créé puis envoyé à la signature | [DOC-MANDAT](05-documents/doc-mandat.md) |
| 2026-10-29 | Produit | Panneau « Aujourd'hui » de la Carte : variante A ; accueil compta « Ce qui demande votre attention », rien ne bloque | [PROD-CARTE-MONACO](06-produit/prod-carte-monaco.md) |
| 2026-10-28 | Produit | Incidents limités aux interventions courantes ; le propriétaire valide lui-même | [PROC-INCIDENTS](03-process-metier/proc-incidents.md) |
| 2026-10-27 | Produit | Mobile épuré : pas de carte sur l'app agence, planning en première page | [PROD-APPS-MOBILES](06-produit/prod-apps-mobiles.md) |
| 2026-10-26 | Marque | Refonte « Monaco lumineux » ; écrans protégés par lm-keep | [MARQUE-HISTORIQUE-DIRECTIONS](08-marque/marque-historique-directions.md) |
| 2026-10-23 | Produit | Accueil Finances « façon Revolut », à ne plus modifier sans accord | [PROD-FINANCES](06-produit/prod-finances.md) |
| 2026-10-23 | Compta | Pas d'interface pour le cabinet comptable dans l'espace agence, seulement des documents à exporter | [COMPTA-EXPORTS-CABINET](02-comptabilite/compta-exports-cabinet.md) |
| 2026-10-23 | Automatisations | Alertes de bail dans « À faire aujourd'hui » jusqu'à traitement : échéance M-4, indexation M-1, avis J-20, assurance M-1 | [AUTO-ALERTES-BAIL](04-automatisations/auto-alertes-bail.md) |
| 2026-10-23 | Documents | Bail du secteur libre = modèle CIM 2025 reproduit mot pour mot, vérifié par test, 5 corrections de forme seulement, montants en paramètres | [DOC-BAIL-CIM-2025](05-documents/doc-bail-cim-2025.md) |
| 2026-10-22 | Compta | Comptabilité par lot, jamais par propriétaire (un 467 par lot) ; appels de fonds préparés, validés par l'agence, réglés par le relevé | [COMPTA-COMPTE-DU-LOT](02-comptabilite/compta-compte-du-lot.md) |
| 2026-10-21 | Produit | Trois offres Centraliser 149 / Automatiser 279 / Connecter 479 € HT, 50 lots inclus ; Growth hors offre | [PROD-OFFRES](06-produit/prod-offres.md) |
| 2026-10-21 | Produit | Modules « Relocation » et « Conformité » supprimés ; « Argent » devient « Finances » ; la TVA passe en Comptabilité | [PROD-CARTE-MODULES](06-produit/prod-carte-modules.md) |
| 2026-10-21 | Process | Missions terrain ; le départ du locataire crée les obligations légales (vacance, Journal de Monaco) | [AUTO-OBLIGATIONS-DEPART](04-automatisations/auto-obligations-depart.md) |
| 2026-10-20 | Process | Incidents : 9 statuts, une « prochaine action », seuil propriétaire de 500 € | [PROC-INCIDENTS](03-process-metier/proc-incidents.md) |
| 2026-10-16 | Compta | Encaissements uniquement par import du relevé (CAMT.053, MT940, CSV) en V1 ; EBICS en V2 | [COMPTA-IMPORT-RELEVES](02-comptabilite/compta-import-releves.md) |
| 2026-10-15 | Produit | Carte de Monaco en vraie 3D (MapLibre + OSM) ; messagerie d'abord par l'espace locataire | [PROD-CARTE-MONACO](06-produit/prod-carte-monaco.md) |
| 2026-10-15 | Droit | Référentiel juridique v0.1 : lois 1.235 et 887, arrêté 2000-609, consultés sur Legimonaco | [DROIT-TEXTES-DE-REFERENCE](01-droit-monaco/droit-textes-de-reference.md) |

## Recommandations du conseil simulé (pas des décisions)

| Date | Sujet | Recommandation | Détail |
|---|---|---|---|
| 2026-11-06 | Pilotes | Lettre d'une page signée avec 2 agences à 290 €, puis un mois en parallèle sans mouvement de fonds, critère 10 h gagnées par mois ; arrêter de peaufiner la maquette | [STRAT-CONSEIL-SIMULE](07-strategie-marche/strat-conseil-simule.md) |
| 2026-11-06 | Prix | 390 € catalogue, 290 € pour 2 pilotes pendant 12 mois, mois 1 gratuit et chronométré, remboursement plafonné à 290 €, modules et 490 € seulement après mesure | [STRAT-CONSEIL-SIMULE](07-strategie-marche/strat-conseil-simule.md) |
| 2026-12-01 | Process | Calendrier du mois : avis et reversements en fenêtres de dates ; frise limitée aux étapes datées ; relevé de gestion et facture d'honoraires créés au reversement de chaque propriétaire | [PROC-CALENDRIER-DU-MOIS](03-process-metier/proc-calendrier-du-mois.md) |
| 2026-12-01 | Compta | Un ordre de virements (document pour la banque) par envoi, plusieurs possibles sur plusieurs jours ; relevés de gestion prêts au début du mois suivant pour les propriétaires reversés ; facture d'honoraires au reversement | [COMPTA-REVERSEMENTS](02-comptabilite/compta-reversements.md) |
| 2026-12-01 | Alertes | Un reversement n'est prêt que si le loyer est encaissé ; alertes du calendrier selon les dates de l'agence, les autres selon ce que LocMate identifie dans le relevé bancaire ; relevés de gestion générés depuis l'onglet existant | [COMPTA-REVERSEMENTS](02-comptabilite/compta-reversements.md) |
| 2026-12-01 | Alertes | Relevé de gestion prêt dès que le reversement est transmis ou confirmé (sans attendre la fin du mois) ; règle des factures jointes (proposées d'office, annexées au PDF, sous-dossier du .zip) ; règles écrites en commentaires dans la maquette | [COMPTA-REVERSEMENTS](02-comptabilite/compta-reversements.md) |
| 2026-12-01 | Compta | Honoraires : une facture par propriétaire créée à son reversement ; le document du mois devient un récapitulatif (total des factures émises, provisoire puis définitif) ; virement des honoraires par lots sur plusieurs jours | [COMPTA-REVERSEMENTS](02-comptabilite/compta-reversements.md) |
| 2026-12-01 | Compta | Virements : générer d'abord l'ordre de virements (PDF), puis cliquer « Transmis à la banque » pour les virements du dernier ordre seulement ; générer un relevé de gestion produit son PDF (zip pour tous) | [COMPTA-REVERSEMENTS](02-comptabilite/compta-reversements.md) |
| 2026-12-03 | Process | Cycle : avis à la date de l'agence, quittances à chaque loyer, relevés créés à partir d'une date au fil des loyers, puis reversements, sans blocage entre propriétaires ; ce qui arrive après va au document suivant, l'écriture reste à son mois (remplace « relevé prêt après la transmission ») | [PROC-CALENDRIER-DU-MOIS](03-process-metier/proc-calendrier-du-mois.md) |
| 2026-12-03 | Compta | La facture d'honoraires est émise avec le relevé de gestion (à sa validation), plus à la transmission à la banque ; pas encore codé | [COMPTA-REVERSEMENTS](02-comptabilite/compta-reversements.md) |
| 2026-12-03 | Compta | Dépense du locataire réglée avant remboursement : avancée sur le compte du propriétaire ; plusieurs ordres de virements peuvent attendre ; cycle relevé → validation → reversement codé dans la maquette | [COMPTA-REVERSEMENTS](02-comptabilite/compta-reversements.md) |
| 2026-12-03 | Compta | Mois déjà validé : toute correction (locataire, propriétaire ou montant) se passe sur le mois en cours avec « corrige <mois> » ; le mois validé et les documents envoyés ne changent pas | [COMPTA-CLOTURE](02-comptabilite/compta-cloture.md) |
| 2026-12-03 | Compta | Pas de journal des corrections : la trace (motif, auteur, date) reste dans l'historique de l'opération | [COMPTA-ECRITURES-AUTOMATIQUES](02-comptabilite/compta-ecritures-automatiques.md) |
| 2026-12-03 | Compta | Trop-perçu : reporté par défaut sur le prochain avis (locataire) ou le prochain relevé de gestion (propriétaire) ; remboursement possible | [COMPTA-IMPUTATION-PAIEMENTS](02-comptabilite/compta-imputation-paiements.md) |
| 2026-12-03 | Compta | Une charge peut être réglée à part (hors compte du lot), à l'import de la facture ou en la corrigeant dans Opérations ; après validation du relevé, la correction passe au suivant | [COMPTA-REVERSEMENTS](02-comptabilite/compta-reversements.md) |
| 2026-12-04 | Compta | Corrections : mois non validé corrigé sur place (motif dans l'historique) ; mois validé figé, correction en OD entre comptes de lots sur le mois en cours ; seule une réaffectation passe une écriture, jamais la banque ; codé dans la maquette | [COMPTA-CORRECTIONS](02-comptabilite/compta-corrections.md) |
