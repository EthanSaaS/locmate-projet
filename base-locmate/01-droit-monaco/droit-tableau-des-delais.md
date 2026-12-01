---
id: DROIT-TABLEAU-DES-DELAIS
titre: Tous les délais légaux et contractuels en un tableau
rubrique: 01-droit-monaco
statut: acquis
mis_a_jour: 2026-11-27
liens: [DROIT-DOSSIER-CONFORMITE, DROIT-VACANCE-REMISE-EN-LOCATION, DROIT-1235-CONGE-REPRISE, DROIT-DEPOT-GARANTIE, DOC-BAIL-CIM-CONDITIONS-GENERALES]
sources: [maquette/src/data/legal.ts, maquette/src/data/obligations.ts, maquette/src/contracts/libre.ts, maquette/src/contracts/cim-2025/source.txt]
---

# Tous les délais légaux et contractuels en un tableau

> **En bref** : la liste de référence des délais que LocMate suit, par régime, avec leur point de départ.

## Chiffres, délais, cas
| Délai | Valeur | Point de départ | Régime | Base |
|---|---|---|---|---|
| Déclaration de vacance | 1 mois | Départ du locataire | Loi n° 1.235 | art. 35 |
| Déclaration de vacance | 8 jours | Départ du locataire | Loi n° 887 | loi n° 887 |
| Offre de location à la Direction de l'Habitat | 1 mois (sauf travaux) | Vacance | Loi n° 1.235 | loi art. 35 ; arrêté art. 2 |
| Attestation de conformité jointe à l'offre | Moins d'un an | — | Loi n° 1.235 | arrêté art. 2 |
| Insertion au Journal de Monaco | Avant tout contrat | — | 1.235 et 887 | — |
| Liste des références de loyer | Avant la signature | — | Loi n° 1.235 | art. 18 |
| Déclaration de location + copie du bail enregistré | 8 jours | Conclusion du bail | Loi n° 1.235 | arrêté art. 3, 4, 5 |
| Copie visée du bail | 8 jours | Signature | Loi n° 1.235 | art. 35 |
| Notification de hausse au renouvellement | 6 mois avant | Échéance du bail | Loi n° 1.235 | art. 11 et 19 |
| Congé du locataire | 3 mois de préavis | Demande | Loi n° 1.235 | art. 13 |
| Reprise du bailleur | 6 mois avant | Date d'effet | Loi n° 1.235 | art. 16-1, 16-2 |
| Copie de la reprise au Ministre d'État | 15 jours | Notification | Loi n° 1.235 | art. 16-7 |
| Preuve d'occupation | 15 jours | Demande de la Direction de l'Habitat | Loi n° 1.235 | art. 30 |
| Restitution du dépôt | 2 mois | Remise des clés | 1.235 (loi) ; libre (bail CIM) | art. 21 ; bail CIM |
| Congé, secteur libre | 3 mois avant l'échéance | Échéance | Secteur libre | bail CIM |
| Solde de régularisation des charges | 15 jours | Demande | Secteur libre | bail CIM |
| Clause résolutoire | 8 jours | Sommation ou commandement | Secteur libre | bail CIM, clause 7 |
| Rappel simple facturé | Au-delà du 8e jour de retard | Échéance | Secteur libre | bail CIM, clause 7 |
| Commandement de payer facturé | Au-delà du 15e jour de retard | Échéance | Secteur libre | bail CIM, clause 7 |
| Visites | Préavis de 24 heures | — | Secteur libre | bail CIM, clause 6 |
| Durée du bail | 6 ans (72 mois) | — | 1.235 et 887 | art. 11 ; art. 3 |
| Durée du bail | 1 an, reconduit par période d'un an | — | Secteur libre | bail CIM |
| Préavis du mandat de gestion | 3 mois avant l'expiration | — | Mandat | Mandat, version 1, art. 6 |

## Dans LocMate
- Délais légaux paramétrables : `maquette/src/data/legal.ts` et `maquette/src/data/obligations.ts`.
- Délais du bail CIM (8 jours de clause résolutoire, etc.) : `DEFAULT_PARAMS` dans `maquette/src/contracts/libre.ts`.
