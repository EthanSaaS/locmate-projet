---
id: DROIT-TEXTES-DE-REFERENCE
titre: Les textes de loi suivis par LocMate
rubrique: 01-droit-monaco
statut: acquis
mis_a_jour: 2026-11-27
liens: [DROIT-TROIS-REGIMES, DROIT-DOSSIER-CONFORMITE, DROIT-POINTS-OUVERTS]
sources: [maquette/src/data/legal.ts]
---

# Les textes de loi suivis par LocMate

> **En bref** : le référentiel juridique de LocMate repose sur trois textes monégasques, consultés sur Legimonaco le 15 octobre 2026. Chaque règle cite son texte et son article.

## Ce qu'il faut savoir
**Legimonaco** est le site officiel du droit monégasque. LocMate cite pour chaque règle l'URL de la version consolidée consultée (version qui intègre toutes les modifications).

Le référentiel s'appelle « Référentiel v0.1 · brouillon de démonstration ». Il est organisé en huit domaines : Champ, Éligibilité, Formalités, Durée, Loyer, Dépôt, Congé & reprise, Quittances.

Le secteur libre n'a pas de texte propre dans le référentiel : ses règles viennent du bail (modèle CIM 2025).

## Chiffres, délais, cas
| Texte | Objet | URL consultée | Version |
|---|---|---|---|
| Loi n° 1.235 du 28 décembre 2000 | Conditions de location de certains locaux à usage d'habitation construits ou achevés avant le 1er septembre 1947 | https://legimonaco.mc/tnc/loi/2000/12-28-1.235 | Consolidée · modifications par les lois n° 1.507 et n° 1.508 (2021) ; articles 1er, 14 et 39-1 visés par la décision du Tribunal suprême du 12 juillet 2022 |
| Arrêté ministériel n° 2000-609 du 29 décembre 2000 | Application de la loi n° 1.235 : registre, offre de location, déclaration de location, mandataire | https://legimonaco.mc/tnc/arrete-ministeriel/2000/12-29-2000-609 | En vigueur depuis le 1er janvier 2001 |
| Loi n° 887 du 25 juin 1970 | Locaux à usage d'habitation des 1re et 2e catégories (ordonnance-loi n° 669) | https://legimonaco.mc/tnc/loi/1970/06-25-887 | Article 3 modifié par la loi n° 1.481 du 17 décembre 2019 (en vigueur au 27 juin 2020) |

Autres textes cités ailleurs dans LocMate :
- Code civil monégasque, article 1565 (le bailleur ne garantit pas le trouble causé par des tiers) : clause 2.6 du bail CIM.
- Loi n° 1.362 modifiée (dossier de conformité AMSF) : clause 13 du bail CIM.

## Dans LocMate
- Textes, date de consultation (`CONSULTED_AT = '2026-10-15'`) et règles : `maquette/src/data/legal.ts`.
- Le contrat imprimé d'un bail protégé ou libéralisé cite ces textes avec la mention « Versions consultées sur Legimonaco le 15 octobre 2026 » : `maquette/src/ui/LeasePrint.tsx`.
