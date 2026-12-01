---
id: AUTO-EDL-SUITES
titre: Les suites d'un état des lieux signé
rubrique: 04-automatisations
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-ETAT-DES-LIEUX, AUTO-RAPPELS-DEPOT, PROC-INCIDENTS]
sources: [maquette/src/store/store.ts, maquette/src/data/edl.ts]
---

# Les suites d'un état des lieux signé

> **En bref** : à la signature, LocMate verrouille l'état des lieux, l'archive dans la fiche du bien, au bail et au locataire, coche l'étape correspondante des opérations et prévient locataire et propriétaire. Les anomalies ne deviennent des incidents que si l'agent les choisit.

## Ce qu'il faut savoir
**Déclencheur.** La signature de l'état des lieux sur le téléphone.

**Ce que LocMate fait.**
- Verrouille le document et calcule son empreinte.
- Le range dans les documents (fiche du bien, bail, locataire), avec la taille estimée selon les photos.
- Coche l'étape « état des lieux » des opérations du lot (préavis, état des lieux planifié).
- Note l'événement avec le nombre d'anomalies relevées.
- Prévient le locataire (« … disponible », rubrique Documents) et le propriétaire (« … réalisé »).
- À la sortie, alimente les retenues proposées du dépôt de garantie.

**Garde-fou.** Aucun incident n'est créé sans la validation de l'agent : il choisit les anomalies à suivre dans le récapitulatif. La catégorie et l'urgence (urgent si « hors d'usage ») sont alors proposées.

## Dans LocMate
Récapitulatif et signature de la mission « État des lieux » ; documents du bien. Absent de l'édition MVP.
Fichiers : actions `signEdl`, `edlIncidents` dans `maquette/src/store/store.ts`, `maquette/src/data/edl.ts` (`anomalies`, `contentHash`).
