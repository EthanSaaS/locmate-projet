---
id: PROD-GROWTH
titre: LocMate Growth, construit mais hors offre
rubrique: 06-produit
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROD-OFFRES, PROD-DROITS-OFFRE-ROLE, STRAT-OUTIL-PROSPECTION]
sources: [maquette/src/screens/Growth.tsx, maquette/src/screens/Acquisition.tsx, maquette/src/data/growth.ts, maquette/src/lib/access.ts]
---

# LocMate Growth, construit mais hors offre

> **En bref** : un outil pour aider l'agence à gagner de nouveaux mandats de gestion. Il est construit dans la maquette mais n'est vendu dans aucune offre.

## Ce qu'il faut savoir
**Périmètre.** Mandats de gestion locative uniquement : pas de transaction.

**Données propres à l'agence.** Saisie manuelle ou import de ses fichiers. Pas de collecte automatique, pas de données achetées, pas d'envoi massif : les messages sont préparés, l'utilisateur les envoie lui-même.

**Acquisition.** L'agence partage sur ses propres canaux un formulaire (`/demande-de-gestion`) et un simulateur (`/simulateur`). Chaque demande vient d'un propriétaire qui les a remplis.

**Conversion.** Un mandat signé devient un dossier de gestion (« Créer le dossier de gestion »), sans doublon. Un prospect apparaît sur la carte seulement s'il est rattaché à un immeuble connu.

## Chiffres, délais, cas
| Étape du pipeline | Probabilité (paramètre de l'agence) |
|---|---|
| Nouveau prospect | 5 % |
| Contact établi | 15 % |
| Rendez-vous programmé | 30 % |
| Proposition envoyée | 50 % |
| Négociation | 70 % |
| Mandat signé | 100 % |
| Perdu ou abandonné | 0 % |

## Dans LocMate
`maquette/src/screens/Growth.tsx`, `Acquisition.tsx`, `maquette/src/data/growth.ts`. Droit `growth_crm` marqué `hors_offre` dans `maquette/src/lib/access.ts` : jamais accessible.
