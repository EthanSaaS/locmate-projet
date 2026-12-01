---
id: AUTO-PRINCIPES
titre: Les règles communes à toutes les automatisations
rubrique: 04-automatisations
statut: acquis
mis_a_jour: 2026-11-27
liens: [AUTO-CARTE, PROC-ROLES-AGENCE, PROD-OFFRES]
sources: [maquette/src/store/store.ts, maquette/src/screens/Settings.tsx, maquette/src/ui/RelanceSettings.tsx, maquette/src/lib/access.ts, maquette/src/domain/lease.ts, mémoire feedback-mvp-telecharger (2026-11-27)]
---

# Les règles communes à toutes les automatisations

> **En bref** : LocMate prépare, calcule et rappelle ; une personne valide ce qui engage. Chaque automatisation est soit « Automatique » (LocMate agit seul), soit « À valider » (LocMate prépare et le propose dans « À faire aujourd'hui »). Les courriers à portée juridique sont toujours à valider.

## Ce qu'il faut savoir
**Deux modes.** « Automatique » : LocMate envoie seul. « À valider » : LocMate prépare un brouillon ; rien ne part sans un clic.

**Rien de juridique sans humain.** Aucune action juridique automatique : pas de congé, pas de mise en demeure, pas de démarche administrative envoyée seule. Le planificateur d'alertes du bail ne fait que rappeler.

**Aucun argent ne bouge seul.** LocMate n'exécute aucun virement : reversements, honoraires et restitutions de dépôt sont saisis par l'agence dans sa banque, puis confirmés par le relevé.

**Jamais de correspondance forcée.** Le rapprochement ne force jamais une correspondance incertaine : les cas douteux sont soumis à l'agence.

**Pas de valeur inventée.** Indices, taux d'enregistrement, retenues : une valeur non connue reste à saisir ou à confirmer.

**Tout se règle et se coupe.** Chaque automatisation s'active ou se désactive ; délais, mode et destinataire des relances se modifient.

**Tout laisse une trace.** Les actions automatiques sont journalisées (« Dernières actions automatiques ») avec leur canal. Les événements faits par une règle portent l'auteur « LocMate · règle automatique ».

**Offre et rôle.** Les notifications, rappels et relances automatisées font partie de l'offre Automatiser ; seul l'administrateur les règle.

**Édition MVP.** Les documents destinés au locataire se téléchargent ; rien n'est « envoyé via l'app » ni automatiquement, faute de canal d'envoi.

## Dans LocMate
Paramètres › Relances et automatisations (familles de relances, puis liste « Automatisations ») ; Équipe › Règles automatiques ; journal « Dernières actions automatiques ».
Fichiers : `maquette/src/store/store.ts` (`initialAutomations`, `workflows`, `automationLog`), `maquette/src/ui/RelanceSettings.tsx`, `maquette/src/lib/access.ts` (`standard_automations`).
