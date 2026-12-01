---
id: PROD-DROITS-OFFRE-ROLE
titre: Un accès dépend de l'offre ET du rôle
rubrique: 06-produit
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROD-OFFRES, PROD-EQUIPE-PLANNING, PROD-MVP-PERIMETRE]
sources: [maquette/src/lib/access.ts, maquette/src/data/team.ts, maquette/src/ui/Guard.tsx]
---

# Un accès dépend de l'offre ET du rôle

> **En bref** : une fonction est ouverte si l'offre de l'agence la contient et si le rôle de la personne y a droit. Une seule fonction de décision sert partout.

## Ce qu'il faut savoir
**Deux dimensions.** L'offre souscrite (Centraliser, Automatiser, Connecter) et le rôle de l'utilisateur (administrateur, gestionnaire, comptable).

**Trois réponses possibles quand c'est fermé** : il faut une offre supérieure ; le rôle n'y a pas droit ; la fonction n'est pas disponible (hors offre ou retirée de l'édition MVP).

**Les espaces externes** (artisan, assureur, comptable) et les automatismes ne dépendent que de l'offre : il n'y a pas de rôle agence derrière un lien externe.

**En production, le contrôle doit se faire côté serveur.** « Un contrôle uniquement visuel ne protège rien. »

**Sélecteur d'offre.** En démonstration, un administrateur peut basculer d'offre (`DEMO_MODE = true`). Dans une version commerciale, l'offre viendra du service d'abonnement et le sélecteur sera désactivé.

## Chiffres, délais, cas
| Rôle | Libellé à l'écran | Voit |
|---|---|---|
| admin | « Associé · administrateur » | Tout : biens, finances, messages, équipe, abonnement |
| gestionnaire | « Gestionnaire » | Biens, baux, interventions, échanges. Pas l'onglet Finances |
| comptable | « Comptable » | Encaissements, relevés, reversements, comptabilité. Biens en lecture, pas de messages |

Fonctions « hors offre » : implémentées mais jamais accessibles. Aujourd'hui, seule `growth_crm` (LocMate Growth) l'est.

## Dans LocMate
- `check(plan, role, key)`, `can`, `planHas`, table `FEATURES` : `maquette/src/lib/access.ts` (tests `access.test.ts`).
- Rôles : `ROLES` dans `maquette/src/data/team.ts`. Équipe de démo : Camille Rinaldi et Marc-Olivier Blanchi (admin), Hugo Fabre (gestionnaire), Léa Moreau (comptable).
- Garde des pages : `<Guard feature>` / `<Guard perm>` (`maquette/src/ui/Guard.tsx`). Paramètres › Équipe › « Ce que chaque rôle voit ».
