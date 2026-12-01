---
id: PROD-MESSAGES-INCIDENTS
titre: Messages et incidents, les échanges au même endroit
rubrique: 06-produit
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROD-OFFRE-AUTOMATISER, PROD-PORTAIL-LOCATAIRE, PROD-PORTAIL-ARTISAN, PROC-INCIDENTS, AUTO-RELANCES-LOYERS]
sources: [maquette/src/screens/Messages.tsx, maquette/src/screens/Interventions.tsx, maquette/src/data/extra.ts, memory/project-locmate.md]
---

# Messages et incidents, les échanges au même endroit

> **En bref** : Messages regroupe les échanges avec locataires et propriétaires et les relances. Les incidents suivent un fil « façon livraison » partagé entre locataire, agence, artisan et assurance.

## Ce qu'il faut savoir
**Messages.** Deux listes (Locataires, Propriétaires). Pendant l'échange, le panneau « Le bien en un coup d'œil » montre le solde dû, le bail et le dépôt. LocMate peut proposer une « Réponse suggérée » avec le bon document ; l'agence relit et envoie. Un bouton « Copier » permet d'envoyer soi-même par e-mail ou WhatsApp.

**Relances.** Elles suivent les règles de l'agence (« Automatique » ou « À valider »). Les courriers à portée juridique sont toujours à valider ; la mise en demeure part par courrier, hors de l'outil.

**Incidents : périmètre.** Les interventions courantes seulement : plomberie, serrurerie, électroménager, stores, chauffage, climatisation, petits dégâts des eaux. Rénovations et chantiers restent hors LocMate.

**Incidents : quatre phases** pour le lecteur (Problème, Devis, Intervention, Terminé). Chaque situation tient en une phrase, dit qui agit et propose une seule action.

**Un statut, trois libellés.** Le même état se lit différemment selon l'espace, par exemple « Validation nécessaire » (agence), « Devis en cours de validation » (locataire), « Votre validation est attendue » (propriétaire).

**Accord du propriétaire.** L'agence ne saisit pas d'accord « reçu par téléphone » : le propriétaire valide lui-même le devis dans son espace (décision du 28/10/2026).

## Chiffres, délais, cas
Statuts internes d'un incident (9) : Signalé, À qualifier, Intervention à organiser, Devis en attente, Validation nécessaire, Intervention programmée, En cours, Résolu, Clôturé. Un incident simple peut sauter des étapes.

## Dans LocMate
- `maquette/src/screens/Messages.tsx` ; `maquette/src/screens/Interventions.tsx` ; `lib/incidentFlow.ts` ; `ui/IncidentKit.tsx` ; libellés `TICKET_STAGE` dans `maquette/src/data/extra.ts`.
- Offre Automatiser (messagerie, incidents). Édition MVP : incidents retirés, Messages marqué « À venir ».
