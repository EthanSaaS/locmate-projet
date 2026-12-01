---
id: DROIT-1235-CHAMP-ELIGIBILITE
titre: Secteur protégé, quels logements et quels locataires
rubrique: 01-droit-monaco
statut: acquis
mis_a_jour: 2026-11-27
liens: [DROIT-TROIS-REGIMES, DROIT-VACANCE-REMISE-EN-LOCATION, DROIT-1235-BAIL-ET-DECLARATION, DROIT-POINTS-OUVERTS]
sources: [maquette/src/data/legal.ts, maquette/src/screens/BailFlow.tsx]
---

# Secteur protégé, quels logements et quels locataires

> **En bref** : la loi n° 1.235 vise les logements construits ou achevés avant le 1er septembre 1947. Ils sont réservés à des catégories de personnes protégées, inscrites au registre de la Direction de l'Habitat, dans un ordre de priorité.

## Ce qu'il faut savoir
**Locaux concernés** (art. 1er) : locaux d'habitation construits ou achevés avant le 1er septembre 1947, hors exclusions prévues par le texte (locaux relevant de la loi n° 887, etc.). L'article 1er est visé par la décision du Tribunal suprême du 12 juillet 2022.

**Personnes protégées**, par ordre de priorité (art. 3, 4, 5 et 8) :
1. nationaux monégasques ;
2. étrangers liés à un Monégasque (sous conditions de l'art. 3) ;
3. et 4. « Enfants du Pays » ;
5. étrangers résidant à Monaco depuis 40 ans sans interruption.

**Registre** (loi art. 6, arrêté art. 1er) : le candidat s'inscrit sur le registre de la Direction de l'Habitat, par formulaire, avec ses justificatifs. La Direction délivre une attestation d'inscription.

**Exclusion** (loi art. 7, arrêté art. 1er) : est exclu le candidat qui dispose déjà d'un logement adapté à Monaco, ou dans les communes limitrophes pour les étrangers. La demande comporte une certification à ce sujet.

Après trois publications infructueuses (art. 35), le logement peut être loué à une personne non protégée ; le bail doit alors être visé.

## Chiffres, délais, cas
| Règle | Article | Pièce à tracer |
|---|---|---|
| Catégories et priorité | loi art. 3, 4, 5 et 8 | Pièces justifiant la catégorie |
| Inscription au registre | loi art. 6 ; arrêté art. 1er | Attestation d'inscription |
| Absence de logement adapté | loi art. 7 ; arrêté art. 1er | Certification du candidat |

## Dans LocMate
- Règles `r-champ`, `r-categories`, `r-registre`, `r-exclusion` : `maquette/src/data/legal.ts`.
- À l'étape « Régime » du bail, le gestionnaire choisit la catégorie du locataire dans la liste (dont « Après trois publications infructueuses (art. 35) : visa requis ») : `CATS` dans `maquette/src/screens/BailFlow.tsx`.
- Les justificatifs d'éligibilité figurent dans les annexes du contrat pour un bail hors secteur libre : `maquette/src/ui/LeasePrint.tsx`.
