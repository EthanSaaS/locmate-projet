---
id: DROIT-LOI-887
titre: Secteur libéralisé (loi n° 887), un régime à part
rubrique: 01-droit-monaco
statut: acquis
mis_a_jour: 2026-11-27
liens: [DROIT-TROIS-REGIMES, DROIT-VACANCE-REMISE-EN-LOCATION, DOC-BAIL-PROVISOIRE, DROIT-POINTS-OUVERTS]
sources: [maquette/src/data/legal.ts, maquette/src/data/obligations.ts, maquette/src/screens/BailFlow.tsx, maquette/src/screens/TenantApp.tsx, LocMate_Specification_Creation_Bien_Bail.docx]
---

# Secteur libéralisé (loi n° 887), un régime à part

> **En bref** : la loi n° 887 vise les logements de 1re et 2e catégorie devenus vacants ou nouvellement loués. Le bail dure six ans, seul le locataire peut le résilier chaque année, et seules certaines personnes peuvent louer.

## Ce qu'il faut savoir
**Locaux concernés** (art. 1er et 2) : logements classés en 1re catégorie ou en 2e catégorie (sous-catégories A et B) au sens de l'ordonnance-loi n° 669, devenus vacants ou nouvellement mis en location. Le classement du local doit être documenté.

**Qui peut louer** (art. 3) :
- ascendants ou descendants du propriétaire (et conjoints ou partenaires) ;
- nationaux monégasques ;
- personnes domiciliées à Monaco depuis au moins 5 ans et y travaillant depuis plus de 6 mois ;
- personnes travaillant à Monaco depuis au moins 5 ans.

**Bail** (art. 3) : six ans. Il est résiliable chaque année, à l'initiative du seul locataire. Une clause d'indexation peut être insérée. Les modalités sont fixées par ordonnance souveraine.

**Vacance** : déclaration à la Direction de l'Habitat dans les 8 jours après le départ, puis insertion au Journal de Monaco avant tout contrat.

Ce régime ne doit être assimilé ni à la loi n° 1.235 ni au secteur libre. L'agence rencontrée ne le gère pas aujourd'hui : le workflow reste configurable.

## Chiffres, délais, cas
| Règle | Valeur | Article |
|---|---|---|
| Durée | 72 mois (6 ans), vérifiée automatiquement | art. 3 |
| Résiliation | Chaque année, par le locataire seul | art. 3 |
| Indexation | Clause possible | art. 3 |
| Déclaration de vacance | 8 jours après le départ | loi n° 887 |
| Justificatifs | Justificatifs de la condition retenue | art. 3 |

## Dans LocMate
- Règles `r887-*` : `maquette/src/data/legal.ts` ; délai de déclaration : `DECLARATION_DELAY.loi887` dans `maquette/src/data/obligations.ts`.
- Choix de la condition du locataire à l'étape « Régime » : `CATS.loi887` dans `maquette/src/screens/BailFlow.tsx`.
- Le locataire lit : « Résiliable chaque année à votre initiative (loi n° 887, art. 3) » : `maquette/src/screens/TenantApp.tsx`.
- Contrat : contrat provisoire « Bail d'habitation, secteur libéralisé · Loi n° 887 · modèle à confirmer » (DOC-BAIL-PROVISOIRE).

## À trancher
- Textes associés : l'ordonnance-loi n° 669 et l'ordonnance souveraine d'application restent à consulter (dépôt, formalités, congé du bailleur). Elles sont à intégrer au référentiel.
