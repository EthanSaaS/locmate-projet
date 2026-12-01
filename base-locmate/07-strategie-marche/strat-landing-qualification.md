---
id: STRAT-LANDING-QUALIFICATION
titre: La landing page : inscrire, qualifier, puis proposer une démo
rubrique: 07-strategie-marche
statut: acquis
mis_a_jour: 2026-11-27
liens: [STRAT-PROPOSITION-VALEUR, STRAT-CIBLES-AGENCES, STRAT-RESERVATION-DEMO, STRAT-OUTIL-PROSPECTION]
sources: ["LP LOCMATE/index.html", "LP LOCMATE/README.md", memory/project-prospection.md, memory/reference-vps-hostinger.md]
---

# La landing page : inscrire, qualifier, puis proposer une démo

> **En bref** : la landing page https://locmate.app présente LocMate et recueille les inscriptions. Après l'e-mail, cinq questions courtes qualifient l'agence, puis on propose de réserver une démo de 30 minutes. Chaque réponse s'enregistre au fil de l'eau.

## Ce qu'il faut savoir
Le bouton principal est « Découvrir LocMate en avant-première ». La phrase sous le formulaire : « Inscrivez-vous pour être informé des premiers accès et des prochaines démonstrations. »

Chaque étape s'enregistre sur la même fiche. Une inscription incomplète n'est donc pas perdue (statut : e-mail seul, en cours, terminée).

Un visiteur venu d'un e-mail de prospection est relié à son agence par le lien (`?c=`).

La mesure d'audience se fait sans cookie et sans conserver l'adresse IP.

En ligne sur `locmate.app` depuis le 23/11/2026 ; ouverte aux moteurs de recherche depuis le 24/11/2026.

## Chiffres, délais, cas
| Étape du questionnaire | Question |
|---|---|
| 1 | Quelle est votre adresse e-mail professionnelle ? |
| 2 | Quel est le nom de votre agence ? |
| 3 | Quels outils utilisez-vous pour votre gestion locative ? (plusieurs réponses) |
| 4 | Combien de biens gérez-vous ? |
| 5 | Prénom et nom, puis « Aujourd'hui, quelles sont les tâches qui vous prennent le plus de temps ? » |

Écran final : « Merci pour votre inscription ! Envie de découvrir LocMate parmi les premiers ? » avec « Réserver une démo » ou « Plus tard ».

Données conservées jusqu'à la désinscription, et au plus 3 ans après le dernier échange.

## Dans LocMate
Fichier `LP LOCMATE/index.html` (réservation : `reservation.js`, `reservation.css`). Les inscriptions arrivent dans l'outil de prospection par `/api/lead`. Statistiques de visite : outil › Tableau de bord › « Landing page ».
