---
id: PROD-SOUSCRIPTION
titre: De la page des offres à l'espace prêt
rubrique: 06-produit
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROD-OFFRES, PROD-INSTALLATION, PROD-PAIEMENT-ABONNEMENTS]
sources: [maquette/src/screens/Landing.tsx, maquette/src/screens/Signup.tsx, maquette/src/screens/Onboarding.tsx, maquette/src/App.tsx]
---

# De la page des offres à l'espace prêt

> **En bref** : dans la version complète, une agence choisit son offre selon son nombre de lots, s'inscrit, puis installe son agence et ses données. Un ancien accueil par offre existe encore dans le code.

## Ce qu'il faut savoir
**L'enchaînement actuel** : page des offres → choix de l'offre et du nombre de lots → souscription (agence, récapitulatif) → installation en 7 étapes → produit.

**L'ancien accueil par offre** (« Onboarding ») venait après la souscription. Depuis le 23/11/2026, la fin de l'installation le marque comme fait : il n'apparaît plus dans l'enchaînement.

**Aucun paiement réel.** La page le dit : « Maquette de démonstration · tarifs indicatifs hors taxes · aucun paiement n'est réalisé. »

**Principe de l'ancien accueil.** Il suivait l'offre : chaque offre ajoute seulement ses propres étapes. Chaque étape est passable, pour que l'espace soit utilisable dès la fin.

La page des offres de la maquette est une référence visuelle, pas le site commercial final (décision du 21/10/2026). Le site public est la landing page `locmate.app`.

## Chiffres, délais, cas
| Offre | Étapes de l'accueil |
|---|---|
| Centraliser (5) | Votre agence, Comptabilité, Relances, Vos biens, Votre carte |
| Automatiser (7) | + Portails clients, Incidents et messages |
| Connecter (9) | + Artisans et partenaires, Votre équipe |

## Dans LocMate
`maquette/src/screens/Landing.tsx` (affichée par défaut et après déconnexion), `Signup.tsx`, `Onboarding.tsx` (`stepsFor`). Absent de l'édition MVP, qui démarre directement connectée.
