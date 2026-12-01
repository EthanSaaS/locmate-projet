---
id: PROC-VIE-DU-BAIL
titre: Le calendrier d'un bail en cours
rubrique: 03-process-metier
statut: acquis
mis_a_jour: 2026-11-27
liens: [AUTO-ALERTES-BAIL, PROC-APPEL-LOYERS, PROC-INDEXATION, PROC-ECHEANCE-BAIL, PROC-ASSURANCE-HABITATION, PROC-RELANCES-IMPAYES]
sources: [maquette/src/domain/lease.ts, maquette/src/lib/leaseTasks.ts, mémoire project-locmate (v33, 2026-10-23)]
---

# Le calendrier d'un bail en cours

> **En bref** : chaque bail produit ses propres rendez-vous : avis d'échéance, révision du loyer, attestation d'assurance, décision avant l'échéance. LocMate les fait apparaître au bon moment dans « À faire aujourd'hui » et les y laisse jusqu'à ce qu'ils soient traités.

## Ce qu'il faut savoir
Les dates viennent des règles du bail. Un bail créé avec LocMate utilise ses propres règles. Un bail repris d'un autre logiciel utilise les règles par défaut : préavis de 3 mois, alerte 1 mois avant.

Une tâche disparaît quand l'agent la marque traitée, ou, pour l'échéance, quand la fin du bail est passée.

Aucune action juridique n'est déclenchée seule. Pour le secteur protégé, les démarches auprès de la Direction de l'Habitat (modèle, visa du bail, exemplaires) sont un rappel : rien n'est envoyé automatiquement.

## Chiffres, délais, cas
| Rendez-vous | Apparaît | Reste jusqu'à |
|---|---|---|
| Avis d'échéance | 20 jours avant la période (réglable, 1 à 60 jours) | Envoi ou téléchargement de l'avis |
| Indexation | 1 mois avant la date de révision | Révision appliquée |
| Attestation d'assurance | 1 mois avant l'expiration (ou délai réglé dans Paramètres › Relances) | Demande faite |
| Échéance du bail | Alerte de préavis : fin − préavis − 1 mois (M-4 pour un préavis de 3 mois) | Fin du bail |
| Carte de séjour du locataire | 2 mois avant l'expiration | (alerte du bail) |
| Changement de fréquence de paiement | 1 mois avant | (alerte du bail) |

## Dans LocMate
Bloc « À faire aujourd'hui » de la Carte, panneaux ouverts depuis ce bloc ; carte « Règles du bail » de la fiche du bien ; Planning (ligne groupée « 97 avis » plutôt que 97 lignes).
Fichiers : `maquette/src/lib/leaseTasks.ts` (`leaseTasks`, `rulesOf`), `maquette/src/domain/lease.ts` (`scheduleAlerts`, `noticeDates`), `maquette/src/ui/LeaseTasks.tsx`.
