# LocMate Prospection

Outil de prospection des agences : compteur en direct, CRM, séquence d'e-mails avec relances, remerciement après inscription, suivi des réponses. Il est séparé de la LP (`../LP LOCMATE`) et relié à elle par son formulaire.

Il existe sous deux formes, avec la même interface et les mêmes règles (`lib/core.js`).

## 1. L'artefact (envoi assisté)

Page publiée sur claude.ai : « LocMate Prospection ». Les données (agences, envois, réponses, réglages) sont gardées par l'artefact et se mettent à jour en direct.

Un artefact ne peut ni envoyer d'e-mail ni recevoir le formulaire d'une LP. Dans cette forme :

- l'outil rédige chaque e-mail, choisit qui contacter chaque jour (25 au plus) et calcule les relances ;
- vous envoyez depuis votre messagerie (boutons Copier), puis vous cochez « Je l'ai envoyé » ;
- les réponses et les inscriptions se notent à la main ; le compteur avance à chaque inscription notée.

Pour republier après une modification : `node artifact/build.mjs`, puis publier `artifact/dist/index.html` sur l'artefact existant.

## 2. Le moteur hébergé (envoi automatique)

Le dossier lui-même. Il envoie seul, suit ouvertures et clics, lit la boîte de réception, et reçoit les inscriptions de la LP : le compteur avance alors sans intervention.

Essai sur cet ordinateur : double-cliquer sur `Lancer LocMate Prospection.command` (ou `npm start`).

- Outil : http://localhost:4600
- LP reliée (aperçu local) : http://localhost:4601

Sans réglage, il tourne en **simulation** : aucun e-mail ne part, les envois sont seulement inscrits au journal.

Pour passer en envoi réel, remplir `.env` (modèle : `.env.example`) :

1. héberger l'outil et la LP en ligne, renseigner `PUBLIC_URL`, `LP_URL` et `ADMIN_PASSWORD` ;
2. dans `LP LOCMATE/index.html`, mettre l'adresse publique de l'outil dans la variable `API` ;
3. renseigner la boîte d'envoi (SMTP) et la boîte de réception (IMAP), sur une adresse à votre nom et un domaine authentifié (SPF, DKIM, DMARC) ;
4. dans Réglages, cliquer « Effacer les envois simulés », puis lancer la séquence.

## À vérifier avant le premier envoi

- **La liste** (`data/agences.csv`) a été transcrite depuis deux photos. Les noms marqués « à vérifier » ont été déduits de l'adresse e-mail. Relire les adresses avant d'envoyer.
- **Le cadre légal** de la prospection par e-mail entre professionnels à Monaco n'a pas été vérifié.
- L'envoi réel (SMTP) et la relève des réponses (IMAP) n'ont pas pu être essayés sans boîte : seuls la simulation, le suivi et le lien avec la LP l'ont été.

## Règles de la séquence

- Premier e-mail, relance à J+5, dernière relance à J+14. Modifiable dans l'onglet Séquence.
- Une seule adresse par agence reçoit la séquence ; les autres adresses connues servent à reconnaître une réponse ou une inscription.
- Les relances s'arrêtent dès qu'une agence répond, s'inscrit, se désinscrit, ou que son adresse est invalide. Une réponse d'absence ne les arrête pas.
- Les réponses sont classées par mots-clés (intéressée, pas intéressée, absence, désinscription, à lire). Dans le doute : « à lire ».
