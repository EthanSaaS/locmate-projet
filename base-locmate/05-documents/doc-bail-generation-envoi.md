---
id: DOC-BAIL-GENERATION-ENVOI
titre: Du récapitulatif « Tout est prêt » au bail envoyé
rubrique: 05-documents
statut: acquis
mis_a_jour: 2026-11-27
liens: [DOC-BAIL-CIM-2025, DOC-BAIL-CONTROLES, DOC-MISE-EN-PAGE, PROC-PARCOURS-LOCATIF]
sources: [maquette/src/screens/BailLibre.tsx, maquette/src/contracts/docx.ts, maquette/src/contracts/html.ts, LocMate_Specification_Creation_Bien_Bail.docx]
---

# Du récapitulatif « Tout est prêt » au bail envoyé

> **En bref** : le bail se remplit en sept pages, contrat affiché à côté. « Tout est prêt » récapitule tout ; « Envoyer » crée le bail dans LocMate, range le contrat dans le dossier du bien et du locataire et l'envoie par e-mail à chaque partie. LocMate ne lance aucune demande de signature.

## Ce qu'il faut savoir
**Sept pages** : Parties → Bien → Durée → Loyer et charges → Dépôt et indexation → Options → Tout est prêt. Tout ce que LocMate connaît déjà est prérempli (bailleur et agence repris de la fiche du bien ; candidats de l'étape 1 devenus preneurs sans ressaisie).

**« Tout est prêt »** : récapitulatif (bailleur, preneurs, logement, durée, loyer, dépôt, clauses personnalisées), chaque carte avec « Modifier », date de signature saisie en bas. Les points bloquants restent listés.

**Envoyer** : crée le bail, range le contrat (.docx) dans le dossier du bien et du locataire, envoie un e-mail à chaque bailleur et chaque preneur (adresses modifiables avant l'envoi ; envoi simulé en démonstration). Valable pour les trois types de baux.

**Statut à la création** : « signature » si l'utilisateur est administrateur ou gestionnaire, sinon « À contrôler ». Un document n'est jamais « prêt à signer » sans contrôle humain explicite.

**Après l'envoi** : « Imprimer le contrat » (page A4, PDF via le navigateur) et « Télécharger le .docx ». Le fichier s'appelle `bail-<réf>-<immeuble>.docx`. Les données précisées pendant le bail (lot de copropriété, composition, cave, parking, état) reviennent dans la fiche du bien.

**Signature** : lieu, date et nombre d'exemplaires (2, 3 ou 4 ; « Fait en triple exemplaire, dont un pour l'enregistrement » dans le modèle CIM). Mention manuscrite « lu et approuvé » pour le preneur et pour le bailleur ou son représentant.

## Dans LocMate
- Écran : parcours locatif › étape 3 « Bail » : `maquette/src/screens/BailLibre.tsx`.
- Word (.docx) avec vrais styles, pied de page « Paraphes · Page X / Y », tableau de signatures insécable, mention « Généré par LocMate » : `maquette/src/contracts/docx.ts`.
- Page A4 imprimable : `maquette/src/contracts/html.ts`.
