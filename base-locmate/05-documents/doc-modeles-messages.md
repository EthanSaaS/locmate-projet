---
id: DOC-MODELES-MESSAGES
titre: Les modèles de messages de l'agence et leurs variables
rubrique: 05-documents
statut: acquis
mis_a_jour: 2026-11-27
liens: [DOC-RELANCES, DOC-AVIS-ECHEANCE, DOC-DOCUMENTS-PROPRIETAIRE, AUTO-RELANCES-LOYERS]
sources: [maquette/src/lib/templates.ts, maquette/src/screens/Settings.tsx]
---

# Les modèles de messages de l'agence et leurs variables

> **En bref** : chaque envoi type (relances, avis, appel de fonds, assurance) a un texte modèle avec des variables entre accolades, remplies pour chaque destinataire. Le texte reste modifiable avant chaque envoi manuel.

## Ce qu'il faut savoir
Les modèles se règlent dans Paramètres › Relances et automatisations › « Modèles de messages ». Une variable inconnue reste visible, pour être corrigée.

Les formulations sont des exemples, à adapter par l’agence.

## Chiffres, délais, cas
| Modèle | Destinataire | Usage |
|---|---|---|
| Rappel amiable | Locataire | Relance J+5 |
| Relance formelle | Locataire | Relance J+15 |
| Mise en demeure | Locataire | Relance J+30 · courrier recommandé |
| Appel de fonds | Propriétaire | Envoi d'un appel de fonds, avec la lettre en PDF |
| Avis d'échéance | Locataire | Avec l'avis en PDF |
| Attestation d'assurance | Locataire | Demande avant l'expiration de l'attestation |

| Variables locataire | Variables propriétaire |
|---|---|
| {civilite} Madame / Monsieur, {prenom}, {nom}, {montant} dû, {echeances} mois concernés, {bien}, {date_limite} (+8 jours), {gestionnaire}, {agence} | {proprietaire}, {montant}, {reference}, {motif}, {bien}, {gestionnaire}, {agence} |

Le montant et les mois impayés sont calculés à partir des échéances du locataire.

## Dans LocMate
- Modèles, variables et remplissage : `DEFAULT_TEMPLATES`, `VARIABLES`, `render`, `tenantVars`, `ownerVars` dans `maquette/src/lib/templates.ts`.
- Écran : `maquette/src/screens/Settings.tsx` (section « Modèles de messages »).
