---
id: DROIT-TROIS-REGIMES
titre: Trois régimes locatifs à Monaco, jamais confondus
rubrique: 01-droit-monaco
statut: acquis
mis_a_jour: 2026-11-27
liens: [DROIT-SECTEUR-LIBRE, DROIT-1235-CHAMP-ELIGIBILITE, DROIT-LOI-887, DROIT-TEXTES-DE-REFERENCE, PROD-BIENS-ET-BAUX]
sources: [maquette/src/data/types.ts, maquette/src/domain/property.ts, maquette/src/lib/status.ts, maquette/src/config/sectors.json, LocMate_Specification_Creation_Bien_Bail.docx]
---

# Trois régimes locatifs à Monaco, jamais confondus

> **En bref** : chaque logement relève d'un régime : secteur libre, secteur protégé (loi n° 1.235) ou secteur libéralisé (loi n° 887). LocMate propose le régime, le gestionnaire le confirme, et toutes les règles du bail en découlent.

## Ce qu'il faut savoir
Le **régime locatif** est le cadre juridique qui s'applique à un logement. Il fixe qui peut louer, la durée du bail, le loyer, le dépôt et les démarches administratives.

Les trois régimes sont réellement distincts. La spécification insiste : ne jamais fusionner « secteur protégé » et « 887 ». Leurs démarches et la liberté laissée aux parties ne sont pas les mêmes.

Le régime se règle au niveau du bien, pas du bail. LocMate le **suggère** (par exemple « Suggéré · immeuble récent » sur Libre pour un immeuble construit après 1947). Un gestionnaire le **confirme** toujours, avec la base retenue, son nom et la date.

Le choix du secteur n'existe que pour un appartement, un studio ou une villa. Pour un bureau, un parking ou une cave, il est grisé et enregistré « libre » par défaut.

Deux valeurs d'attente existent : « Autre régime » et « Régime à confirmer ». Le bien peut être créé, mais aucun bail ne peut être activé tant que le régime n'est pas précisé, car les règles financières en dépendent.

## Chiffres, délais, cas
| Régime | Libellé dans LocMate | Texte | Ce que LocMate prépare |
|---|---|---|---|
| Secteur libre | « Secteur libre » | Droit commun monégasque, hors lois n° 1.235 et n° 887 | Durée, préavis, indexation et renouvellement se règlent dans le bail (modèle CIM 2025) |
| Secteur protégé | « Secteur protégé · loi n° 1.235 » | Loi n° 1.235 du 28 décembre 2000 | Logements achevés avant le 1er septembre 1947, loués aux personnes protégées ; déclaration de vacance et démarches auprès de la Direction de l'Habitat ; bail sur le modèle et le visa de l'Habitat ; loyer et révision encadrés |
| Secteur libéralisé | « Secteur libéralisé · loi n° 887 » | Loi n° 887 du 25 juin 1970 | Règles séparées, paramétrables au bail ; déclaration de vacance à la Direction de l'Habitat |
| Autre régime | « Autre régime » | À préciser | Aucune règle automatique ; bail préparé mais pas activé |
| À confirmer | « Régime à confirmer » | — | Bail bloqué jusqu'à confirmation |

## Dans LocMate
- Choix du secteur à l'étape 1 de « Nouveau bien sous gestion » (Libre, Protégé, Libéralisé) : `maquette/src/screens/NewProperty.tsx`.
- Badges et explications par régime : `REGIME_INFO` dans `maquette/src/domain/property.ts` ; libellés dans `maquette/src/lib/status.ts`.
- Suggestion puis confirmation tracée (`RegimeCheck` : suggéré / confirmé, base, auteur, date) : `maquette/src/data/types.ts`.
- Règles par secteur modifiables sans redéploiement (Paramètres › Fiche du bien) : `maquette/src/config/sectors.json`. Les règles des secteurs protégé et libéralisé y sont vides, « à définir par l'agence » : aucune n'est présumée.
