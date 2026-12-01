---
id: STRAT-RESERVATION-DEMO
titre: La réservation de démos : un Calendly maison intégré à la landing page
rubrique: 07-strategie-marche
statut: acquis
mis_a_jour: 2026-11-27
liens: [STRAT-DEMO-EN-DIRECT, STRAT-LANDING-QUALIFICATION, STRAT-SEQUENCE-EMAILS]
sources: [memory/project-reservation-demo.md, prospection-locmate/lib/booking.js]
---

# La réservation de démos : un Calendly maison intégré à la landing page

> **En bref** : une agence peut réserver une démo de 30 minutes directement depuis la landing page ou depuis un lien dans l'e-mail. Les créneaux sont regroupés en deux plages par jour ouvré, sur les trois prochains jours ouvrés. En ligne depuis le 18/11/2026.

## Ce qu'il faut savoir
Pas de redirection vers un service externe : le calendrier est dans la page. Les informations déjà saisies à l'inscription sont reprises.

Les créneaux sont regroupés sur des plages concentrées, pour garder le reste de la journée libre.

Depuis le 20/11/2026, les démos se font sur la maquette. Elles sont donc proposées dès le premier e-mail, avec une fenêtre glissante de 3 jours ouvrés (« voir plus » si complet).

Tant que la boîte d'envoi n'est pas branchée, la page ne promet ni e-mail de confirmation ni invitation calendrier. L'équipe confirme à la main (textes provisoires depuis le 23/11/2026).

## Chiffres, délais, cas
| Réglage | Valeur |
|---|---|
| Titre | « Découvrez LocMate en 30 minutes. » |
| Durée | 30 min + 10 min de battement |
| Jours | lundi à vendredi |
| Plages | 09:30 – 11:30 et 14:00 – 16:40 |
| Fenêtre | 3 jours ouvrés glissants, réservation possible jusqu'à 60 jours |

| Déroulé annoncé | Contenu |
|---|---|
| 0 – 5 min | « Votre gestion aujourd'hui. » Outils, volume de biens, ce qui prend le plus de temps |
| 5 – 25 min | « LocMate sur vos cas. » Loyers, indexations, quittances, reversements et baux monégasques |
| 25 – 30 min | « Vos questions et la suite. » Accès en avant-première et reprise des données |

Statuts suivis : Inscrit, Démo réservée, Démo réalisée, plus annulations, reports et taux de conversion inscription → rendez-vous.

## Dans LocMate
Page publique : https://locmate.app/demo/ (`?c=` agence prospectée, `?rdv=` gérer). Espace interne : outil › Démos (onglets Rendez-vous, Disponibilités, Page de réservation). Code : `prospection-locmate/lib/booking.js`.
