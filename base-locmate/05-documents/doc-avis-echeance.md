---
id: DOC-AVIS-ECHEANCE
titre: L'avis d'échéance, ce que le locataire doit payer et comment
rubrique: 05-documents
statut: à trancher
mis_a_jour: 2026-11-27
liens: [DOC-QUITTANCE, DOC-RELANCES, DOC-MISE-EN-PAGE, PROC-INDEXATION, PROC-ECHEANCIER-AU-JOUR-PRES]
sources: [maquette/src/lib/financeDocs.ts, maquette/src/ui/LeaseTasks.tsx, maquette/src/lib/templates.ts, avis-echeance-LOC-BL-2025-0259-2026-11.pdf, memory/feedback-mvp-telecharger.md]
---

# L'avis d'échéance, ce que le locataire doit payer et comment

> **En bref** : avant chaque période, LocMate prépare l'avis d'échéance de chaque locataire : montant à régler et date limite, calcul détaillé, IBAN du compte mandant et référence de virement. Chaque avis est contrôlé avant d'être remis. Dans le MVP, les avis se téléchargent ; ils ne sont pas envoyés par l'application.

## Ce qu'il faut savoir
L'**avis d'échéance** (ou appel de loyer) demande au locataire le loyer et les charges d'une période. Il ne vaut pas quittance.

**Contenu** (modèle validé sur le canvas « Avis d'échéance et quittances ») :
- titre du mois (« Loyer de novembre 2026 »), du trimestre (« Loyer du trimestre · … à … ») ou, au premier avis, « Premier loyer · du … au … » ;
- nom et adresse du locataire, logement et référence du bail ;
- montant à régler en grand, « À régler avant le … », et le calcul à côté : loyer, provision sur charges, TVA si le lot est taxable, total ;
- reste dû des mois précédents, en rouge, ajouté au total ;
- **prorata** au premier avis : jours occupés seulement (« loyer × jours / jours de la période »), puis le montant des mois suivants ;
- **révision** : encadré « Révision annuelle de votre loyer au … » avec ancien et nouveau loyer, variation appliquée, « Les charges ne changent pas » ;
- « Comment régler » : virement sur le compte mandant (IBAN, banque, agence) et référence à indiquer ;
- « Votre location » : logement, bailleur, bail, loyer prévu au bail, prochaine révision ;
- « Cet avis ne vaut pas quittance : la quittance vous est envoyée dès réception de votre paiement. »

**Contrôle avant remise** : chaque avis reçoit un statut. « Conforme » ; « À vérifier » (prorata, loyer ou charges différents du bail, pas d'e-mail du locataire) ; « Bloqué » si une indexation non appliquée tombe avant ou pendant la période : il ne peut pas partir à l'ancien loyer.

**Télécharger, pas envoyer** (décision du 27/11/2026) : dans le MVP, il n'existe pas encore de canal vers le locataire. Les avis se téléchargent (un PDF, un avis par page pour un lot) et s'ouvrent en aperçu ; aucun envoi automatique.

## Chiffres, délais, cas
| Exemple réel | Valeur |
|---|---|
| Référence de paiement | LOC-BL-2025-0259-2026-11 (LOC + bail + année-mois) |
| Période | du 1 novembre 2026 au 30 novembre 2026 |
| Loyer + provision | 11 700,00 € + 410,00 € = 12 110,00 € |
| Date limite | 5 novembre 2026 |

## Dans LocMate
- Document : `avisHtml` et `docContext` dans `maquette/src/lib/financeDocs.ts`.
- Panneau « Avis d'échéance » ouvert depuis « À faire aujourd'hui » (filtres Conformes, À vérifier, Bloqués ; « Aperçu du PDF ») : `maquette/src/ui/LeaseTasks.tsx`. Le bouton actuel est encore « Envoyer N avis en PDF ».
- Texte d'accompagnement : modèle « Avis d'échéance » dans `maquette/src/lib/templates.ts`.

## À trancher
- Choix de la présentation « Télécharger / Aperçu » parmi les propositions A, B et C du canvas : rien n'est changé dans la maquette avant ce choix.
