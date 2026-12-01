---
id: DROIT-VACANCE-REMISE-EN-LOCATION
titre: Logement libéré, déclarer la vacance puis publier l'offre
rubrique: 01-droit-monaco
statut: acquis
mis_a_jour: 2026-11-27
liens: [DROIT-1235-CHAMP-ELIGIBILITE, DROIT-LOI-887, DROIT-TABLEAU-DES-DELAIS, PROC-SORTIE-LOCATAIRE, AUTO-OBLIGATIONS-DEPART]
sources: [maquette/src/data/obligations.ts, maquette/src/data/legal.ts, maquette/src/ui/Departure.tsx, maquette/src/screens/BailFlow.tsx]
---

# Logement libéré, déclarer la vacance puis publier l'offre

> **En bref** : en secteur protégé et libéralisé, quand un locataire part, l'agence déclare la vacance à la Direction de l'Habitat (1 mois en loi n° 1.235, 8 jours en loi n° 887) et publie l'offre au Journal de Monaco avant tout nouveau bail.

## Ce qu'il faut savoir
**Vacance** : le logement est libre, plus personne ne l'occupe. La date du départ fait courir le délai.

**Déclaration de vacance** : le local libéré est déclaré vacant à la Direction de l'Habitat (loi n° 1.235, art. 35).

**Offre de location à la Direction de l'Habitat** (loi art. 35, arrêté art. 2) : l'offre indique la situation et la composition des locaux, le prix proposé et les références ayant servi à le fixer. Elle est accompagnée d'une attestation de conformité de moins d'un an. Délai : un mois après la vacance, sauf travaux.

**Insertion au Journal de Monaco** : l'offre est publiée pour que les personnes prioritaires puissent postuler, avant tout contrat. Elle n'a pas de date limite, mais elle est exigée avant toute signature.

En secteur libre, rien de tout cela n'est prévu.

## Chiffres, délais, cas
| Obligation | Loi n° 1.235 | Loi n° 887 | Secteur libre |
|---|---|---|---|
| Déclarer la vacance à la Direction de l'Habitat | 1 mois après le départ | 8 jours après le départ | Non |
| Offre de location (avec attestation de conformité de moins d'un an) | 1 mois après la vacance, sauf travaux | — | Non |
| Publier l'offre au Journal de Monaco | Avant tout contrat | Avant tout contrat | Non |

Pièces à garder : accusé de déclaration (n° d'enregistrement), offre et attestation de conformité, n° de parution au Journal de Monaco.

## Dans LocMate
- « Enregistrer le départ » crée automatiquement les deux obligations (« Déclarer la vacance à la Direction de l'Habitat », « Publier l'offre de location au Journal de Monaco ») avec leur date limite : `obligationsOnDeparture` dans `maquette/src/data/obligations.ts`, dialogue dans `maquette/src/ui/Departure.tsx`.
- Rappel affiché sur la carte et dans les notifications : « Déclarer la vacance à l'Habitat », puis « Déclaration de vacance en retard » une fois la date passée (`vacancyReminder`).
- Suivi dans Argent › Loyers › « Obligations légales (vacance, Journal de Monaco) ».
- Dans la création du bail, l'étape « Insertion au Journal de Monaco » bloque la préparation du bail tant que la publication n'est pas validée (date de parution, n° facultatif, case « Je confirme que l'annonce a bien été publiée au Journal de Monaco ») : `maquette/src/screens/BailFlow.tsx`.
