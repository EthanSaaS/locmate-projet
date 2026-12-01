---
id: DROIT-1235-CONGE-REPRISE
titre: Secteur protégé, congé du locataire et reprise du bailleur
rubrique: 01-droit-monaco
statut: acquis
mis_a_jour: 2026-11-27
liens: [DROIT-1235-DUREE-ET-LOYER, DROIT-1235-OCCUPATION-VENTE, DROIT-TABLEAU-DES-DELAIS]
sources: [maquette/src/data/legal.ts, maquette/src/screens/TenantApp.tsx]
---

# Secteur protégé, congé du locataire et reprise du bailleur

> **En bref** : en loi n° 1.235, le locataire peut partir à tout moment avec trois mois de préavis. Le bailleur qui reprend le logement le notifie six mois avant, en nommant le bénéficiaire, et en adresse copie au Ministre d'État sous 15 jours.

## Ce qu'il faut savoir
**Congé du locataire** (art. 13) : résiliation à tout moment, par lettre recommandée ou acte extrajudiciaire, avec un préavis de 3 mois.

**Droit de reprise du bailleur** (art. 16-1, 16-2 et 16-7) : le bailleur peut reprendre le logement (pour lui ou un proche). La reprise est notifiée **à peine de nullité** (sinon elle ne vaut rien), en précisant le bénéficiaire. Une copie est adressée au Ministre d'État dans les 15 jours. Des protections spécifiques existent pour certains locataires.

## Chiffres, délais, cas
| Qui | Délai | Forme | Article |
|---|---|---|---|
| Locataire | 3 mois de préavis, à tout moment | LRAR ou acte extrajudiciaire | art. 13 |
| Bailleur (reprise) | 6 mois avant la date d'effet | Notification précisant le bénéficiaire | art. 16-1, 16-2 |
| Bailleur (copie) | 15 jours | Copie au Ministre d'État | art. 16-7 |

## Dans LocMate
- Règles `r-conge-locataire` et `r-reprise` : `maquette/src/data/legal.ts`. La reprise apparaît dans le dossier de conformité d'un bail actif qui finit dans moins de 400 jours.
- Le locataire lit dans son application : « À tout moment, avec un préavis de 3 mois (loi n° 1.235, art. 13) » : `maquette/src/screens/TenantApp.tsx`.
