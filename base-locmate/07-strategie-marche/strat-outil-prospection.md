---
id: STRAT-OUTIL-PROSPECTION
titre: L'outil de prospection : un petit lemlist maison pour contacter les agences
rubrique: 07-strategie-marche
statut: acquis
mis_a_jour: 2026-11-27
liens: [STRAT-SEQUENCE-EMAILS, STRAT-ACCROCHES, STRAT-LANDING-QUALIFICATION, STRAT-RESERVATION-DEMO]
sources: [prospection-locmate/LISEZ-MOI.md, prospection-locmate/lib/core.js, memory/project-prospection.md, memory/reference-vps-hostinger.md]
---

# L'outil de prospection : un petit lemlist maison pour contacter les agences

> **En bref** : LocMate a son propre outil de prospection, inspiré de lemlist (logiciel d'e-mails commerciaux). Il liste les agences, prépare les e-mails et les relances, suit les réponses et les inscriptions. Il tourne en ligne sur https://locmate.app/outil/, en envoi assisté tant que la boîte d'envoi n'est pas branchée.

## Ce qu'il faut savoir
L'outil est séparé de la landing page mais relié à elle : une inscription sur la landing page arrive dans la fiche de l'agence.

Il existe sous deux formes, avec la même interface et les mêmes règles :
- **le moteur hébergé** sur le serveur, la version de référence depuis le 17/11/2026 ;
- **l'artefact « LocMate Prospection »** sur claude.ai, qui garde seulement l'analyse des réponses par Claude et le bouton « Proposer une phrase ».

**Envoi assisté.** Sans boîte d'envoi branchée, l'outil rédige et planifie, puis l'équipe envoie depuis sa messagerie et coche « Je l'ai envoyé ». Il bascule seul en envoi automatique quand les développeurs branchent la boîte.

**Garde-fou au branchement.** Au premier démarrage avec la boîte, la séquence est mise en pause. Les e-mails retenus attendent un choix : « Envoyer maintenant » ou « Je l'ai déjà envoyé ».

Seules les agences dont le message est marqué « prêt » partent (réglage `require_review`).

## Chiffres, délais, cas
| Menu | Contenu |
|---|---|
| Suivi › Compteur | Compteur des inscriptions en direct |
| Suivi › Tableau de bord | « À traiter en priorité », envoyés, ouverts, clics, réponses, inscriptions ; onglet « Landing page » |
| Prospection › Agences | Les 101 agences, fiche en tiroir |
| Prospection › Modèles | Jusqu'à 3 mails types de premier contact, relances, remerciement |
| Prospection › Messages | Par agence : modèle, phrase propre à l'agence, aperçu, « C'est prêt » |
| Prospection › Envois | File du jour |
| Prospection › Réponses | Réponses classées |
| Réglages | Expéditeur, plages, boîte |

Température d'une agence dans le Tableau de bord : Chaud / Tiède / Froid. Une inscription coche d'office « à rappeler ».

Vocabulaire voulu par le fondateur : modèle, prêt / à préparer. Plus de « campagne », « revue », « version A/B/C ».

## Dans LocMate
Dossier `prospection-locmate/` : règles communes `lib/core.js`, interface `public/app.js`, serveur `server.js`, liste `data/agences.csv`. En ligne : https://locmate.app/outil/ (accès par identifiant). Les codes d'accès ne figurent jamais dans la base.
