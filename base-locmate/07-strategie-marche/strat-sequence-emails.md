---
id: STRAT-SEQUENCE-EMAILS
titre: La séquence d'e-mails : un premier message, deux relances, puis on s'arrête
rubrique: 07-strategie-marche
statut: acquis
mis_a_jour: 2026-11-27
liens: [STRAT-OUTIL-PROSPECTION, STRAT-ACCROCHES, STRAT-RESERVATION-DEMO]
sources: [prospection-locmate/lib/core.js, prospection-locmate/LISEZ-MOI.md, memory/project-prospection.md]
---

# La séquence d'e-mails : un premier message, deux relances, puis on s'arrête

> **En bref** : chaque agence reçoit au plus trois e-mails : le premier, une relance à J+5, une dernière à J+14. Tout s'arrête dès qu'elle répond ou s'inscrit. On n'envoie pas plus de 25 e-mails par jour, en semaine, aux heures de bureau.

## Ce qu'il faut savoir
Une seule adresse par agence reçoit la séquence. Les autres adresses connues servent à reconnaître une réponse ou une inscription.

Le premier e-mail parle d'un constat (beaucoup de tâches manuelles, des outils peu adaptés), présente LocMate, insère une phrase propre à l'agence, puis propose de s'inscrire pour une démonstration.

La première relance pose une seule question : « quelle tâche manuelle vous prend le plus de temps aujourd'hui ? » La seconde annonce qu'aucune relance ne suivra.

Après une inscription, un e-mail de remerciement part, avec le lien de réservation de démo. Il attend 20 minutes et saute si une démo est réservée entre-temps.

Ton voulu : « on » pour LocMate, « vous » pour l'agence, jamais « elles ». LocMate en gras. Signature : Ethan Mekies et Maxime Giacoletto, co-fondateurs.

## Chiffres, délais, cas
| Étape | Délai | Objet |
|---|---|---|
| Premier e-mail | J0 | « LocMate, un outil de gestion locative pensé pour Monaco » |
| Relance 1 | 5 jours après | Même fil (« Re: ») |
| Relance 2 | 9 jours après la relance 1 (J+14) | Même fil |
| Remerciement | après inscription | « Bienvenue parmi les premières agences LocMate » |

| Réglage | Valeur |
|---|---|
| Plafond quotidien | 25 e-mails |
| Plage d'envoi | 09:00 – 17:30 |
| Écart entre deux envois | 4 à 9 minutes |

| Événement | Effet sur les relances |
|---|---|
| Réponse, inscription, désinscription, adresse invalide | Arrêt |
| Réponse d'absence | Pas d'arrêt |

Classement automatique des réponses par mots-clés : intéressée, pas intéressée, absence, désinscription, à lire (dans le doute).

## Dans LocMate
Modèles et réglages par défaut : `DEFAULTS` dans `prospection-locmate/lib/core.js` ; classement : `classify` dans le même fichier. Modifiable dans l'onglet Modèles de l'outil.
