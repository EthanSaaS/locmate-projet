---
id: MARQUE-TON-EDITORIAL
titre: Le ton LocMate, simple et concret
rubrique: 08-marque
statut: acquis
mis_a_jour: 2026-11-27
liens: [MARQUE-NOM-PROMESSE, MARQUE-PERSONNAGE, PROD-MVP-PERIMETRE, COMPTA-RELEVES-PROPRIETAIRES]
sources: [memory/feedback-illustrer-canvas.md, memory/feedback-personnage-locmate.md, memory/feedback-mvp-telecharger.md, memory/project-locmate.md, memory/project-video-vision.md, maquette/src/screens/Installation.tsx]
---

# Le ton LocMate, simple et concret

> **En bref** : des phrases courtes, des mots de métier, une action à la fois. LocMate dit ce qu'il a fait et ce qu'il attend ; il ne promet jamais ce qui n'existe pas.

## Ce qu'il faut savoir
**Peu de jargon.** Les longues analyses en texte ne passent pas : simplifier, ou illustrer sur le canvas (schéma du parcours + seuls les écrans qui changent).

**Les libellés du métier.** Nommer les choses comme la maquette les nomme : « avis d'échéance », « appels de fonds », « reversements », « compte mandant ».

**LocMate parle en « je »** quand il guide (installation) : « Ne remettez rien en forme : envoyez-moi vos fichiers comme ils sont. » Il rassure : « Rien n'entre dans votre espace sans que vous l'ayez vu. » « Rien ne presse. »

**L'utilisateur garde la main.** Formules types : « préparé par LocMate · à valider », « Suggestion LocMate », « Vous gardez les décisions ».

**Pas de promesse fausse.** Ce qui n'est pas branché est marqué « Simulation » ou « À venir ». Dans le MVP, on écrit « Télécharger », pas « Envoyer ».

**Pas de mot « IA ».**

**Constat juste sur le marché** : il existe des logiciels, mais français, pas adaptés à Monaco et pas modernes. Ne pas dire qu'il n'y a que des tableurs.

**Documents pour propriétaires et locataires** : peu de pages, mots simples, texte plus grand ; le chiffre clé en grand (montant reçu ou à reverser en vert). Pour une révision : indiquer le taux appliqué (« +3,00 % »), ancien et nouveau loyer côte à côte, sans ancien loyer barré.

**Quand c'est ambigu, demander** ou nommer le document par son titre avant de modifier.

## Chiffres, délais, cas
| Au lieu de… | Écrire… |
|---|---|
| « Mate » | « LocMate » |
| « Envoyer en PDF via l'app » (MVP) | « Télécharger », « Aperçu » |
| « espace locataire / application » (MVP) | « e-mail » |
| « Suivre » (film) | « Piloter. » |
| « le coéquipier de votre gestion » | « le coéquipier de la gestion locative à Monaco » |

## Dans LocMate
Textes de l'installation : `maquette/src/screens/Installation.tsx`. Bascule des libellés MVP : `ed(complet, mvp)` dans `maquette/src/lib/edition.ts`.
