---
id: DOC-CONTRAT-BAIL-SEUL
titre: Le contrat de démonstration du bail seul, appuyé sur le référentiel
rubrique: 05-documents
statut: acquis
mis_a_jour: 2026-11-27
liens: [DOC-BAIL-CIM-2025, DROIT-TEXTES-DE-REFERENCE, DROIT-DOSSIER-CONFORMITE]
sources: [maquette/src/ui/LeasePrint.tsx, maquette/src/ui/LeaseDoc.tsx, maquette/src/screens/BailFlow.tsx]
---

# Le contrat de démonstration du bail seul, appuyé sur le référentiel

> **En bref** : l'ancien parcours « bail seul » produit un « Contrat de location » générique, dont les articles propres au régime reprennent les règles du référentiel juridique avec leur source. Il porte la mention « Modèle de démonstration… sans valeur juridique ».

## Ce qu'il faut savoir
Ce contrat sert au bail créé hors parcours locatif (renouvellement ou bail déjà négocié, depuis « Créer un bail » de la fiche du bien).

**Articles** : Objet et désignation ; Régime applicable (avec les textes de loi pour 1.235 et 887) ; Durée ; Loyer et charges (TVA si le lot est taxable) ; Dépôt de garantie ; État des lieux ; Obligations du locataire ; Obligations du bailleur ; Congé et résiliation ; Conditions particulières ; Élection de domicile ; Annexes.

**Selon le régime** : en 1.235, les articles Durée, Loyer, Dépôt et Congé insèrent les règles `r-duree`, `r-hausse`, `r-depot`, `r-conge-locataire` ; en 887, `r887-duree`, `r887-indexation`, `r887-resiliation`. En secteur libre, le contrat renvoie aux stipulations du contrat et au droit commun du louage.

**Annexes** : état des lieux d'entrée, attestation d'assurance du locataire, copie de la pièce d'identité, et justificatifs d'éligibilité hors secteur libre.

## Dans LocMate
- Contrat imprimable : `leaseHtml` dans `maquette/src/ui/LeasePrint.tsx` ; aperçu à l'écran : `maquette/src/ui/LeaseDoc.tsx`.
- Parcours : `maquette/src/screens/BailFlow.tsx`.
