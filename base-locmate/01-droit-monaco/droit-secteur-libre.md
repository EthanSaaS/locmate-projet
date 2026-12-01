---
id: DROIT-SECTEUR-LIBRE
titre: Secteur libre, tout se règle dans le bail
rubrique: 01-droit-monaco
statut: acquis
mis_a_jour: 2026-11-27
liens: [DROIT-TROIS-REGIMES, DOC-BAIL-CIM-2025, DOC-BAIL-CIM-CLAUSES-FINANCIERES, DROIT-DEPOT-GARANTIE]
sources: [maquette/src/domain/property.ts, maquette/src/config/sectors.json, maquette/src/contracts/cim-2025/source.txt, maquette/src/data/legal.ts]
---

# Secteur libre, tout se règle dans le bail

> **En bref** : en secteur libre, loyer et conditions sont fixés librement entre les parties. Aucune démarche administrative n'est prévue ; les règles de durée, préavis, indexation et dépôt viennent du modèle de bail CIM 2025.

## Ce qu'il faut savoir
Le secteur libre relève du droit commun monégasque, hors lois n° 1.235 et n° 887. C'est le cas d'un immeuble récent (construit après 1947).

Il n'y a aucune contrainte de loyer au niveau du bien. LocMate prépare seulement les réglages du futur bail : durée, préavis, indexation, renouvellement.

Aucune formalité administrative spécifique n'est codée : pas de déclaration de vacance, pas de publication. Au départ d'un locataire, LocMate l'affiche : « Secteur libre : aucune déclaration de vacance prévue ».

Les valeurs du bail sont des suggestions modifiables, jamais des vérités universelles (préavis fréquent de 3 mois, plancher d'indexation de 3 %, dépôt de 3 mois).

## Chiffres, délais, cas
Règles du modèle CIM 2025, appliquées par défaut :

| Sujet | Règle du modèle |
|---|---|
| Durée | Un an par défaut (fin = début + 1 an − 1 jour) |
| Renouvellement | Tacite reconduction par période d'un an |
| Congé | Par l'une ou l'autre des parties, trois mois avant l'échéance, par lettre recommandée avec accusé de réception |
| Loyer | Annuel, hors charges ou charges comprises, payable d'avance (mois, trimestre ou année) |
| Dépôt | Trois mois de loyer et charges, réajusté chaque année, restitué au plus tard deux mois après la remise des clés |
| Indexation | Annuelle, IRL ou ICC (INSEE), plancher de 3 % facultatif |
| Sous-location et cession | Interdites (clause 1) |

## Dans LocMate
- Explication du régime : `REGIME_INFO.libre` dans `maquette/src/domain/property.ts`.
- Configuration du secteur (modèle « CIM-2025 ») : `maquette/src/config/sectors.json`.
- Texte du bail : `maquette/src/contracts/cim-2025/template.json`.
- Message au départ : `maquette/src/ui/Departure.tsx`.
- Côté locataire, le préavis affiché est « Selon les conditions prévues au bail » : `maquette/src/screens/TenantApp.tsx`.
