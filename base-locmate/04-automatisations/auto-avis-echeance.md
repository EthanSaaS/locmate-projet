---
id: AUTO-AVIS-ECHEANCE
titre: Préparer les avis d'échéance de chaque bail
rubrique: 04-automatisations
statut: acquis
mis_a_jour: 2026-11-27
liens: [PROC-APPEL-LOYERS, AUTO-INDEXATION, AUTO-CALENDRIER-ALERTES, AUTO-CARTE]
sources: [maquette/src/store/store.ts, maquette/src/lib/leaseTasks.ts, maquette/src/ui/LeaseTasks.tsx, mémoire feedback-mvp-telecharger (2026-11-27)]
---

# Préparer les avis d'échéance de chaque bail

> **En bref** : avant chaque période, LocMate prépare l'avis d'échéance de chaque bail actif, au jour près, et le contrôle. L'agent vérifie la liste, puis télécharge (MVP) ou envoie les avis.

## Ce qu'il faut savoir
**Déclencheur.** 20 jours avant le début de la période de chaque bail (réglable de 1 à 60 jours). Planification affichée : « Le 25 de chaque mois · 06:00 ».

**Ce que LocMate fait.** Calcule le montant de la période (prorata, révision en cours de période, frais en plus). Remplit le texte avec le modèle « Avis d'échéance ». Contrôle chaque avis : bon, à vérifier ou bloqué. Après l'envoi, range le PDF dans les documents du locataire et marque la tâche traitée.

**Garde-fou.** Un avis est bloqué si une indexation non appliquée tombe avant ou pendant la période. Les avis à vérifier (prorata, montant différent du bail, pas d'e-mail) ne sont pas cochés d'office. Dans l'édition MVP, rien n'est envoyé : l'agent télécharge les avis.

## Dans LocMate
Tâche « Avis d'échéance à envoyer » dans « À faire aujourd'hui » ; automatisation « Génération des avis d'échéance » dans Paramètres (mode Automatique).
Fichiers : `maquette/src/lib/leaseTasks.ts` (`nextAvis`), `maquette/src/ui/LeaseTasks.tsx`, `sendAvis` et `avisLeadDays` dans `maquette/src/store/store.ts`.
