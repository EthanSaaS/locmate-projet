---
id: PROD-DEMO-EN-DIRECT
titre: La démo se fait en direct, avec une fenêtre présentateur
rubrique: 06-produit
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROD-MVP-PERIMETRE, PROD-EDITIONS-BUILD, PROD-RESERVATION-DEMO, STRAT-DEMO-EN-DIRECT]
sources: [maquette/src/ui/Presenter.tsx, maquette/src/App.tsx, memory/project-demo-mvp.md]
---

# La démo se fait en direct, avec une fenêtre présentateur

> **En bref** : chaque démo est un rendez-vous de 30 minutes en direct sur l'édition MVP. Le prospect ne voit que l'application ; le script reste dans une seconde fenêtre.

## Ce qu'il faut savoir
Décision du 20/11/2026 : plus de démo « à la carte » ni de démo interactive envoyée après le rendez-vous.

**Deux fenêtres.** Le même lien s'ouvre deux fois. Chaque onglet choisit « Écran partagé » ou « Présentateur ». La fenêtre présentateur pilote l'écran partagé. On ne partage que l'onglet LocMate.

**Personnalisation.** Sur l'écran de départ, on saisit le nom de la personne, celui de son agence et son logo. Ils apparaissent dans « Bonjour … », l'avatar, l'en-tête et les documents, et tiennent après une réinitialisation.

**Ouverture.** On commence par écouter : « Combien de lots gérez-vous, et avec quels outils aujourd'hui ? Qu'est-ce qui vous prend le plus de temps chaque mois ? » Les irritants décident de l'ordre des scénarios.

## Chiffres, délais, cas
| Scénario | Titre dans le script | Durée |
|---|---|---|
| Avant | « Avant de commencer » | 1 min |
| Installation | « L'installation de l'agence, en 7 étapes » | 3 min |
| Carte | « Tout votre parc en un coup d'œil » | 4 min |
| Finances | « Le relevé bancaire traité en quelques minutes » | 6 min |
| Parcours | « Du candidat aux clés, sans ressaisie » | 7 min |
| Messages | « La suite : les échanges au même endroit » | 2 min |
| Fin | « Conclure » | 2 min |

Total : 25 minutes de scénarios. Question finale : « Qu'est-ce qui vous ferait gagner le plus de temps dès le premier mois ? », puis se taire.

Phrases clés du script : « LocMate n'exécute aucun virement » ; « Quand LocMate hésite, il le dit » ; « La connexion directe viendra banque par banque ».

## Dans LocMate
- Scénarios et textes « à dire » : `SCENARIOS` dans `maquette/src/ui/Presenter.tsx` ; route `/presentateur` ; liaison par BroadcastChannel.
- Personnalisation : `applyPerso` (Presenter.tsx). Choix de départ : `StartChooser`.
- Lanceur local : `Lancer la démo MVP.command`. Artefact « LocMate · Démo MVP ».
- La version locale est la valeur sûre : la liaison entre fenêtres n'a pas été testée dans claude.ai.
