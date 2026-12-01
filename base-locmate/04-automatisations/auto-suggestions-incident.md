---
id: AUTO-SUGGESTIONS-INCIDENT
titre: Suggérer la catégorie et l'artisan d'un incident
rubrique: 04-automatisations
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-INCIDENTS, PROC-INTERVENTION-ARTISAN]
sources: [maquette/src/lib/incidents.ts]
---

# Suggérer la catégorie et l'artisan d'un incident

> **En bref** : LocMate lit le signalement du locataire pour proposer une catégorie, et cherche si un artisan est déjà intervenu dans le logement ou l'immeuble. Une ou deux suggestions au plus, toujours soumises à validation.

## Ce qu'il faut savoir
**Déclencheur.** L'ouverture d'un incident non clôturé.

**Ce que LocMate fait.**
- Devine la catégorie à partir de mots-clés du titre et de la description (« fuite », « robinet » → Plomberie ; « radiateur » → Chauffage ; « prise », « disjoncteur » → Électricité ; « serrure », « badge » → Serrurerie…).
- Retrouve un incident terminé de même catégorie dans le logement, sinon dans l'immeuble, et propose son prestataire (« … est déjà intervenu dans ce logement »).
- Sinon, signale un « Incident similaire déjà traité ».

**Garde-fou.** Rien n'est appliqué seul : l'agent clique « Appliquer » ou « Proposer ce prestataire ». Le journal note « suggestion validée ».

## Chiffres, délais, cas
| Catégorie | Mots déclencheurs (extraits) |
|---|---|
| Plomberie | fuite, eau, évier, robinet, wc, siphon, ballon, douche |
| Chauffage | chauffage, radiateur, chaudière, thermostat |
| Climatisation | clim |
| Électricité | électricité, prise, courant, disjoncteur, lumière |
| Serrurerie | serrure, clé, porte, verrou, badge |
| Électroménager | four, lave-, frigo, plaque, hotte |
| Menuiserie | volet, fenêtre, placard |

## Dans LocMate
Fiche incident (encart de suggestions).
Fichier : `maquette/src/lib/incidents.ts` (`guessCategory`, `suggestions`).
